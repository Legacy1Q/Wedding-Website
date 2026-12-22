begin;

-- A row represents the people counted by that spreadsheet row. Only explicitly
-- named adults receive a corresponding invited_adults record.
create table wedding_private.sheet_invitation_rows (
  id uuid primary key,
  household_id uuid not null references wedding_private.households(id),
  person_type text not null check (person_type in ('adult', 'count_only')),
  invited_count integer not null check (invited_count > 0),
  plus_one boolean
);
create index sheet_invitation_rows_household_idx on wedding_private.sheet_invitation_rows(household_id);
alter table wedding_private.sheet_invitation_rows enable row level security;
revoke all on wedding_private.sheet_invitation_rows from public, anon, authenticated, service_role;

create function public.sync_sheet_invitations(snapshot jsonb)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  group_id uuid;
  group_rows jsonb;
  conflicting_group_ids uuid[];
  row_data record;
  category_id_value uuid;
  subcategory_id_value uuid;
  header record;
  total bigint;
  adult_count bigint;
  changes integer := 0;
  affected integer;
  imported integer := 0;
  missing integer;
  rechecked integer := 0;
  conflicts jsonb := '[]';
  receipt uuid;
begin
  if jsonb_typeof(snapshot) is distinct from 'array' or jsonb_array_length(snapshot) > 2000 then
    raise exception using errcode = 'PT400', message = 'Invalid guest snapshot.';
  end if;

  perform pg_advisory_xact_lock(589021, 821);
  -- Legacy imports were keyed by names. Require a deliberate handoff to avoid
  -- duplicating invitations or detaching previously matched RSVP records.
  if exists (
    select 1 from wedding_private.households h
    where not exists (select 1 from wedding_private.sheet_invitation_rows r where r.household_id = h.id)
  ) then
    raise exception using errcode = 'PT409', message = 'Existing invitations need a Sheets handoff.';
  end if;
  if exists (
    select 1 from jsonb_to_recordset(snapshot) as r(id uuid, household_id uuid)
    group by id having id is null or count(*) > 1
  ) or exists (
    select 1 from jsonb_to_recordset(snapshot) as r(household_id uuid) where household_id is null
  ) then
    raise exception using errcode = 'PT400', message = 'Missing or duplicate spreadsheet identifiers.';
  end if;

  select count(*) into missing from wedding_private.sheet_invitation_rows stored
  where not exists (select 1 from jsonb_to_recordset(snapshot) as r(id uuid) where r.id = stored.id);

  if missing > 0 then
    return jsonb_build_object('households_processed', 0, 'missing_rows', missing, 'adult_records_changed', 0,
      'rsvps_rechecked', 0, 'conflicts', jsonb_build_array(jsonb_build_object('code', 'restore_missing_rows')));
  end if;

  with labels as (
    select distinct r.household_id, lower(r.group_label) as label
    from jsonb_to_recordset(snapshot) as r(household_id uuid, group_label text)
    where r.group_label <> ''
  ), conflicts as (
    select label from labels group by label having count(*) > 1
  )
  select array_agg(distinct household_id) into conflicting_group_ids
  from labels join conflicts using (label);

  for group_id, group_rows in
    select (item->>'household_id')::uuid, jsonb_agg(item)
    from jsonb_array_elements(snapshot) as row_data(item) group by 1 order by 1
  loop
    begin
      select r.household_name, r.category, r.subcategory, r.invitation_status into header
      from jsonb_to_recordset(group_rows) as r(household_id uuid, household_name text, category text,
        subcategory text, invitation_status text) where r.household_id = group_id limit 1;

      if header.household_name is null or length(header.household_name) not between 1 and 200
        or header.category is null or length(header.category) not between 1 and 100
        or length(header.subcategory) > 100
        or header.invitation_status is null or header.invitation_status not in ('pending', 'sent', 'cancelled')
        or exists (
          select 1 from jsonb_to_recordset(group_rows) as r(household_id uuid, household_name text,
            category text, subcategory text, invitation_status text)
          where r.household_id = group_id and (r.household_name, r.category, r.subcategory, r.invitation_status)
            is distinct from (header.household_name, header.category, header.subcategory, header.invitation_status)
        ) then
        raise exception using errcode = 'WG001', message = 'household_fields_disagree';
      end if;

      if exists (
        select 1 from wedding_private.sheet_invitation_rows stored
        where stored.household_id = group_id and not exists (
          select 1 from jsonb_to_recordset(group_rows) as r(id uuid, household_id uuid)
          where r.id = stored.id and r.household_id = group_id
        )
      ) or exists (
        select 1 from jsonb_to_recordset(group_rows) as r(id uuid, household_id uuid, person_type text)
        join wedding_private.sheet_invitation_rows stored on stored.id = r.id
        where r.household_id = group_id and (stored.household_id, stored.person_type)
          is distinct from (r.household_id, r.person_type)
      ) then
        raise exception using errcode = 'WG001', message = 'existing_row_missing_moved_or_retyped';
      end if;

      if group_id = any(conflicting_group_ids) then
        raise exception using errcode = 'WG001', message = 'group_label_has_multiple_households';
      end if;

      select sum(r.invited_count), count(*) filter (where r.person_type = 'adult')
      into total, adult_count
      from jsonb_to_recordset(group_rows) as r(household_id uuid, invited_count integer, person_type text)
      where r.household_id = group_id;

      if total is null or total > 2147483647 or adult_count > total or exists (
        select 1 from jsonb_to_recordset(group_rows) as r(household_id uuid, person_type text,
          invited_count integer, plus_one boolean, first_name text, last_name text)
        where r.household_id = group_id and (
          r.person_type is null or r.person_type not in ('adult', 'count_only')
          or r.invited_count is null or r.invited_count <= 0 or (r.plus_one and r.invited_count = 1)
          or (r.person_type = 'adult' and (
            coalesce(length(btrim(r.first_name)), 0) not between 1 and 100
            or coalesce(length(btrim(r.last_name)), 0) not between 1 and 100
          ))
        )
      ) then
        raise exception using errcode = 'WG001', message = 'invalid_invitation_row';
      end if;
      if exists (
        select 1 from jsonb_to_recordset(group_rows) as r(household_id uuid, person_type text, first_name text, last_name text)
        where r.household_id = group_id and r.person_type = 'adult'
        group by wedding_private.rsvp_normalized_name(r.first_name, r.last_name)
        having count(*) > 1
      ) then
        raise exception using errcode = 'WG001', message = 'duplicate_adult_name_in_household';
      end if;
      if exists (
        select 1 from wedding_private.rsvp_submissions s
        where s.household_id = group_id and s.review_status = 'approved'
          and s.approved_adults::bigint + s.approved_children > total
      ) then
        raise exception using errcode = 'WG001', message = 'allowance_below_approved_attendance';
      end if;

      insert into wedding_private.categories (name) values (header.category) on conflict (name) do nothing;
      select id into strict category_id_value from wedding_private.categories where name = header.category;
      subcategory_id_value := null;
      if nullif(header.subcategory, '') is not null then
        insert into wedding_private.subcategories (category_id, name) values (category_id_value, header.subcategory)
        on conflict (category_id, name) do nothing;
        select id into strict subcategory_id_value from wedding_private.subcategories
        where category_id = category_id_value and name = header.subcategory;
      end if;

      insert into wedding_private.households as h
        (id, name, category_id, subcategory_id, original_invited_count, invitation_status)
      values (group_id, header.household_name, category_id_value, subcategory_id_value, total, header.invitation_status)
      on conflict (id) do update set name = excluded.name, category_id = excluded.category_id,
        subcategory_id = excluded.subcategory_id, original_invited_count = excluded.original_invited_count,
        invitation_status = excluded.invitation_status, updated_at = now()
      where (h.name, h.category_id, h.subcategory_id, h.original_invited_count, h.invitation_status)
        is distinct from (excluded.name, excluded.category_id, excluded.subcategory_id,
          excluded.original_invited_count, excluded.invitation_status);

      for row_data in
        select * from jsonb_to_recordset(group_rows) as r(id uuid, household_id uuid, person_type text,
          invited_count integer, plus_one boolean, first_name text, last_name text)
        where r.household_id = group_id order by id
      loop
        insert into wedding_private.sheet_invitation_rows as stored (id, household_id, person_type, invited_count, plus_one)
        values (row_data.id, group_id, row_data.person_type, row_data.invited_count, row_data.plus_one)
        on conflict (id) do update set invited_count = excluded.invited_count, plus_one = excluded.plus_one
        where (stored.invited_count, stored.plus_one) is distinct from (excluded.invited_count, excluded.plus_one);

        if row_data.person_type = 'adult' then
          insert into wedding_private.invited_adults as guest (id, household_id, first_name, last_name)
          values (row_data.id, group_id, row_data.first_name, row_data.last_name)
          on conflict (id) do update set first_name = excluded.first_name, last_name = excluded.last_name
          where (guest.first_name, guest.last_name) is distinct from (excluded.first_name, excluded.last_name);
          get diagnostics affected = row_count;
          changes := changes + affected;
        end if;
      end loop;
      imported := imported + 1;
    exception
      when sqlstate 'WG001' then
        conflicts := conflicts || jsonb_build_array(jsonb_build_object('household_id', group_id, 'code', sqlerrm));
      when check_violation or unique_violation or foreign_key_violation then
        conflicts := conflicts || jsonb_build_array(jsonb_build_object('household_id', group_id, 'code', 'invitation_constraint'));
    end;
  end loop;

  if changes > 0 then
    for receipt in
      select s.id from wedding_private.rsvp_submissions s
      where s.matching_status = 'unmatched' and s.review_status = 'needs_review'
        and not exists (
          select 1 from wedding_private.rsvp_review_records r
          where r.submission_id = s.id and (r.decision is not null or (r.resolved_at is null
            and r.reason <> 'no_single_household_for_all_names'))
        )
        and exists (select 1 from wedding_private.rsvp_adult_responses r where r.submission_id = s.id)
        and not exists (
          select 1 from wedding_private.rsvp_adult_responses r
          where r.submission_id = s.id and not exists (
            select 1 from wedding_private.invited_adults g
            where g.normalized_name = wedding_private.rsvp_normalized_name(r.first_name, r.last_name)
          )
        )
      order by s.submitted_at, s.id for update of s skip locked
    loop
      -- Only retry an automatically unmatched response. Preserve submitted
      -- fields and review history, including the superseded matching flag.
      update wedding_private.rsvp_review_records set resolved_at = now()
      where submission_id = receipt and reason = 'no_single_household_for_all_names' and resolved_at is null;
      update wedding_private.rsvp_submissions set matching_status = 'pending', review_status = 'pending' where id = receipt;
      perform wedding_private.reconcile_rsvp(receipt);
      rechecked := rechecked + 1;
    end loop;
  end if;

  if exists (
    select 1 from wedding_private.invited_adults
    group by normalized_name having count(distinct household_id) > 1
  ) then
    conflicts := conflicts || jsonb_build_array(jsonb_build_object('code', 'shared_adult_names_across_households'));
  end if;

  return jsonb_build_object('households_processed', imported, 'missing_rows', missing,
    'adult_records_changed', changes, 'rsvps_rechecked', rechecked, 'conflicts', conflicts);
end;
$$;

-- Review updates made privately are also visible in the exported update time.
create function wedding_private.stamp_rsvp_update()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.updated_at := clock_timestamp();
  return new;
end;
$$;
revoke all on function wedding_private.stamp_rsvp_update() from public, anon, authenticated, service_role;
create trigger stamp_rsvp_update
before update on wedding_private.rsvp_submissions
for each row when (old is distinct from new)
execute function wedding_private.stamp_rsvp_update();

create function public.export_sheet_rsvps(after_id uuid default null)
returns jsonb
language sql stable security definer set search_path = ''
as $$
  with page as (
    select s.* from wedding_private.rsvp_submissions s
    where after_id is null or s.id > after_id order by s.id limit 50
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', s.id, 'household_id', s.household_id, 'review_status', s.review_status, 'matching_status', s.matching_status,
    'contact', coalesce(s.contact_email, s.contact_phone), 'updated_at', s.updated_at,
    'invited_children', s.reported_invited_children, 'attending_children', s.reported_attending_children, 'children_dietary', s.children_dietary_restrictions,
    'approved_adults', s.approved_adults, 'approved_children', s.approved_children,
    'adults', (select coalesce(jsonb_agg(jsonb_build_object(
      'id', a.id, 'guest_id', a.matched_guest_id, 'attendance', a.attendance, 'dietary', a.dietary_restrictions
    ) order by a.id), '[]'::jsonb)
    from wedding_private.rsvp_adult_responses a where a.submission_id = s.id)
  ) order by s.id), '[]'::jsonb) from page s;
$$;

revoke all on function public.sync_sheet_invitations(jsonb), public.export_sheet_rsvps(uuid) from public, anon, authenticated;
grant execute on function public.sync_sheet_invitations(jsonb), public.export_sheet_rsvps(uuid) to service_role;

create or replace view wedding_private.rsvp_review_queue with (security_invoker = true) as
select submission.id as submission_id, submission.household_id, household.name as household_name,
       submission.matching_status, submission.review_status, submission.submitted_at,
       household.original_invited_count, submission.reported_attending_children,
       coalesce(flags.reasons, '{}'::text[]) as reasons
from wedding_private.rsvp_submissions as submission
left join wedding_private.households as household on household.id = submission.household_id
left join lateral (
  select array_agg(record.reason order by record.reason) as reasons
  from wedding_private.rsvp_review_records as record where record.submission_id = submission.id and record.resolved_at is null
) as flags on true
where submission.review_status in ('pending', 'needs_review');

notify pgrst, 'reload schema';
commit;
