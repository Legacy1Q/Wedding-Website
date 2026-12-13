-- Run after the migrations in a disposable development database. Rolls back all fixtures.
begin;

create function pg_temp.send_rsvp(request_id uuid, adults jsonb, children integer default 0, bucket text default null)
returns uuid language sql as $$
  select public.submit_wedding_rsvp(request_id, jsonb_build_object(
    'adults', adults, 'contact', jsonb_build_object('method', 'email', 'value', 'guest@example.test'),
    'invitedChildren', children, 'attendingChildren', children, 'childrenDietary', '', 'message', ''
  ), coalesce(bucket, encode(sha256(request_id::text::bytea), 'hex')));
$$;

do $$
declare
  category uuid;
  couple uuid := gen_random_uuid();
  single_guest uuid := gen_random_uuid();
  ambiguous_one uuid := gen_random_uuid();
  ambiguous_two uuid := gen_random_uuid();
  doubled uuid := gen_random_uuid();
  request_id uuid := gen_random_uuid();
  receipt uuid;
  flagged uuid;
  couple_response jsonb := '[
    {"firstName":"  exAMPLE","lastName":"  ALPHA  ","attendance":"accepted"},
    {"firstName":"Sample","lastName":"Beta","attendance":"accepted"}
  ]';
  sample_response jsonb := '[{"firstName":"Only","lastName":"Fixture","attendance":"accepted"}]';
begin
  select id into strict category from wedding_private.categories where name = 'Family';
  insert into wedding_private.households (id, name, category_id, original_invited_count, invited_adults, invited_children)
  values (couple, 'Fictional couple', category, 2, 2, 0),
         (single_guest, 'Fictional single', category, 1, null, null),
         (ambiguous_one, 'Fictional duplicate A', category, 1, 1, 0),
         (ambiguous_two, 'Fictional duplicate B', category, 1, 1, 0),
         (doubled, 'Fictional repeated name', category, 2, 2, 0);

  insert into wedding_private.invited_adults (household_id, first_name, last_name)
  values (couple, 'Example', 'Alpha'), (couple, 'Sample', 'Beta'),
         (single_guest, 'Only', 'Fixture'),
         (ambiguous_one, 'Common', 'Fixture'), (ambiguous_two, 'Common', 'Fixture'),
         (doubled, 'Repeated', 'Fixture'), (doubled, 'Repeated', 'Fixture');

  receipt := pg_temp.send_rsvp(request_id, couple_response);
  if not exists (
    select 1 from wedding_private.rsvp_review_queue
    where submission_id = receipt and household_id = couple and matching_status = 'matched'
      and review_status = 'pending' and cardinality(reasons) = 0
  ) or (select count(*) from wedding_private.rsvp_adult_responses
        where submission_id = receipt and matched_guest_id is not null) <> 2 then
    raise exception 'Exact household and guest matching failed.';
  end if;
  if pg_temp.send_rsvp(request_id, couple_response) is distinct from receipt then
    raise exception 'A replay returned a different receipt.';
  end if;

  update wedding_private.rsvp_submissions
  set review_status = 'approved', approved_adults = 2, approved_children = 0
  where id = receipt;
  flagged := pg_temp.send_rsvp(gen_random_uuid(), couple_response);
  if not exists (select 1 from wedding_private.rsvp_review_queue
                 where submission_id = flagged and reasons = array['existing_household_response'])
    or not exists (select 1 from wedding_private.rsvp_submissions
                   where id = receipt and review_status = 'approved' and approved_adults = 2) then
    raise exception 'A repeat did not preserve the existing approval.';
  end if;

  flagged := pg_temp.send_rsvp(gen_random_uuid(), jsonb_build_array(couple_response->0));
  if not exists (select 1 from wedding_private.rsvp_review_queue
                 where submission_id = flagged and 'missing_named_household_members' = any(reasons)) then
    raise exception 'A missing household member was not flagged.';
  end if;

  flagged := pg_temp.send_rsvp(gen_random_uuid(), sample_response, 1);
  if not exists (select 1 from wedding_private.rsvp_review_queue
                 where submission_id = flagged and household_id = single_guest
                   and reasons = array['invitation_limit_exceeded']) then
    raise exception 'The original invite total was not enforced as a review flag.';
  end if;

  flagged := pg_temp.send_rsvp(gen_random_uuid(),
      sample_response || '[{"firstName":"Extra","lastName":"Fixture","attendance":"accepted"}]'::jsonb);
  if not exists (select 1 from wedding_private.rsvp_review_queue
                 where submission_id = flagged and household_id is null and matching_status = 'unmatched'
                   and reasons = array['no_single_household_for_all_names']) then
    raise exception 'An unmatched extra guest was linked to a household.';
  end if;

  flagged := pg_temp.send_rsvp(gen_random_uuid(), sample_response || sample_response);
  if not exists (select 1 from wedding_private.rsvp_review_queue
                 where submission_id = flagged and matching_status = 'ambiguous'
                   and reasons = array['duplicate_submitted_name']) then
    raise exception 'Repeated submitted names were not flagged.';
  end if;

  flagged := pg_temp.send_rsvp(gen_random_uuid(), '[{"firstName":"Common","lastName":"Fixture","attendance":"declined"}]');
  if not exists (select 1 from wedding_private.rsvp_review_queue
                 where submission_id = flagged and matching_status = 'ambiguous'
                   and reasons = array['multiple_possible_households']) then
    raise exception 'Ambiguous households were not flagged.';
  end if;

  flagged := pg_temp.send_rsvp(gen_random_uuid(), '[{"firstName":"Repeated","lastName":"Fixture","attendance":"declined"}]');
  if not exists (select 1 from wedding_private.rsvp_review_queue
                 where submission_id = flagged and matching_status = 'ambiguous'
                   and reasons = array['duplicate_name_in_household']) then
    raise exception 'Duplicate names within a household were not flagged.';
  end if;

  if has_table_privilege('anon', 'wedding_private.rsvp_review_queue', 'select')
    or has_table_privilege('authenticated', 'wedding_private.rsvp_review_queue', 'select')
    or has_function_privilege('anon', 'public.submit_wedding_rsvp(uuid,jsonb,text)', 'execute')
    or has_function_privilege('authenticated', 'public.submit_wedding_rsvp(uuid,jsonb,text)', 'execute')
    or not has_function_privilege('service_role', 'public.submit_wedding_rsvp(uuid,jsonb,text)', 'execute') then
    raise exception 'The review queue or intake function has unexpected grants.';
  end if;
end
$$;

set local role service_role;
do $$
begin
  if pg_temp.send_rsvp(gen_random_uuid(), '[{"firstName":"Unknown","lastName":"Fixture","attendance":"declined"}]') is null then
    raise exception 'The service role did not receive a receipt.';
  end if;
end
$$;
reset role;


do $$
declare
  bucket text := repeat('b', 64);
  test_adults jsonb := '[{"firstName":"Rate","lastName":"Fixture","attendance":"declined"}]';
  original_id uuid := gen_random_uuid();
  receipt uuid;
begin
  receipt := pg_temp.send_rsvp(original_id, test_adults, 0, bucket);
  for attempt in 2..4 loop
    perform pg_temp.send_rsvp(gen_random_uuid(), test_adults, 0, bucket);
  end loop;
  begin
    perform pg_temp.send_rsvp(gen_random_uuid(), test_adults, 0, bucket);
    raise exception 'Fifth submission exceeded the contact quota and should have been rejected';
  exception when sqlstate 'PT429' then
    null;
  end;
  if pg_temp.send_rsvp(original_id, test_adults, 0, bucket) is distinct from receipt then
    raise exception 'Retry should return the original receipt after the quota is reached';
  end if;
  if has_function_privilege('service_role', 'wedding_private.submit_wedding_rsvp_unthrottled(uuid,jsonb)', 'execute') then
    raise exception 'The service role must use the protected RPC';
  end if;
end;
$$;

rollback;
