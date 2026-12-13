begin;

create function wedding_private.rsvp_normalized_name(first_name text, last_name text)
returns text
language sql
immutable
strict
set search_path = ''
as $$
  select pg_catalog.lower(pg_catalog.btrim(
    pg_catalog.regexp_replace(first_name || ' ' || last_name, '[[:space:]]+', ' ', 'g')
  ));
$$;

create function wedding_private.reconcile_rsvp(receipt uuid)
returns void
language plpgsql
set search_path = ''
as $$
declare
  submission wedding_private.rsvp_submissions%rowtype;
  household wedding_private.households%rowtype;
  names text[];
  household_ids uuid[];
  adult_count integer;
  attending_adults integer;
  named_candidates integer;
  match_result text := 'pending';
  reasons text[] := '{}';
begin
  select * into strict submission
  from wedding_private.rsvp_submissions
  where id = receipt
  for update;

  if submission.matching_status <> 'pending' or submission.review_status <> 'pending' then
    return;
  end if;

  select array_agg(wedding_private.rsvp_normalized_name(first_name, last_name)),
         count(*)::integer,
         count(*) filter (where attendance = 'accepted')::integer
    into names, adult_count, attending_adults
  from wedding_private.rsvp_adult_responses where submission_id = receipt;

  if adult_count = 0 then
    match_result := 'unmatched';
    reasons := array_append(reasons, 'missing_adult_responses');
  elsif (select count(distinct name) from unnest(names) as guests(name)) <> adult_count then
    match_result := 'ambiguous';
    reasons := array_append(reasons, 'duplicate_submitted_name');
  else
    select array_agg(candidate.household_id) into household_ids
    from (
      select household_id
      from wedding_private.invited_adults
      where normalized_name = any(names)
      group by household_id
      having count(distinct normalized_name) = adult_count
    ) as candidate;

    if coalesce(cardinality(household_ids), 0) = 0 then
      match_result := 'unmatched';
      reasons := array_append(reasons, 'no_single_household_for_all_names');
    elsif cardinality(household_ids) > 1 then
      match_result := 'ambiguous';
      reasons := array_append(reasons, 'multiple_possible_households');
    else
      select count(*) into named_candidates
      from wedding_private.invited_adults
      where household_id = household_ids[1] and normalized_name = any(names);

      if named_candidates <> adult_count then
        match_result := 'ambiguous';
        reasons := array_append(reasons, 'duplicate_name_in_household');
      else
        -- Serialize repeat-submission checks for this household.
        select * into strict household from wedding_private.households
        where id = household_ids[1] for update;

        match_result := 'matched';

        update wedding_private.rsvp_adult_responses as response
        set matched_guest_id = guest.id
        from wedding_private.invited_adults as guest
        where response.submission_id = receipt and guest.household_id = household.id
          and guest.normalized_name = wedding_private.rsvp_normalized_name(response.first_name, response.last_name);

        if exists (
          select 1 from wedding_private.invited_adults
          where household_id = household.id and not (normalized_name = any(names))
        ) then
          reasons := array_append(reasons, 'missing_named_household_members');
        end if;

        if adult_count::bigint + submission.reported_invited_children > household.original_invited_count
          or attending_adults::bigint + submission.reported_attending_children > household.original_invited_count
          or adult_count > household.invited_adults
          or submission.reported_invited_children > household.invited_children then
          reasons := array_append(reasons, 'invitation_limit_exceeded');
        end if;

        if household.invitation_status = 'cancelled' then
          reasons := array_append(reasons, 'invitation_cancelled');
        end if;

        if exists (
          select 1 from wedding_private.rsvp_submissions
          where household_id = household.id and id <> receipt and review_status <> 'rejected'
        ) then
          reasons := array_append(reasons, 'existing_household_response');
        end if;
      end if;
    end if;
  end if;

  update wedding_private.rsvp_submissions
  set household_id = household.id, matching_status = match_result,
      review_status = case when cardinality(reasons) > 0 then 'needs_review' else 'pending' end,
      updated_at = now()
  where id = receipt;

  insert into wedding_private.rsvp_review_records (submission_id, reason)
  select receipt, reason from unnest(reasons) as flags(reason);
end;
$$;

revoke all on function wedding_private.rsvp_normalized_name(text, text) from public, anon, authenticated, service_role;
revoke all on function wedding_private.reconcile_rsvp(uuid) from public, anon, authenticated, service_role;

-- Preserve the existing submission validation, deadline, and replay semantics.
alter function public.submit_wedding_rsvp(uuid, jsonb) set schema wedding_private;
revoke all on function wedding_private.submit_wedding_rsvp(uuid, jsonb) from service_role;

create function public.submit_wedding_rsvp(request_key uuid, payload jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  receipt uuid;
begin
  receipt := wedding_private.submit_wedding_rsvp(request_key, payload);
  perform wedding_private.reconcile_rsvp(receipt);
  return receipt;
end;
$$;

revoke all on function public.submit_wedding_rsvp(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.submit_wedding_rsvp(uuid, jsonb) to service_role;

create view wedding_private.rsvp_review_queue with (security_invoker = true) as
select submission.id as submission_id, submission.household_id, household.name as household_name,
       submission.matching_status, submission.review_status, submission.submitted_at,
       household.original_invited_count, submission.reported_attending_children,
       coalesce(flags.reasons, '{}'::text[]) as reasons
from wedding_private.rsvp_submissions as submission
left join wedding_private.households as household on household.id = submission.household_id
left join lateral (
  select array_agg(record.reason order by record.reason) as reasons
  from wedding_private.rsvp_review_records as record where record.submission_id = submission.id
) as flags on true
where submission.review_status in ('pending', 'needs_review');

revoke all on wedding_private.rsvp_review_queue from public, anon, authenticated, service_role;

notify pgrst, 'reload schema';

commit;
