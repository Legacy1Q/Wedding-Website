-- Run on a disposable migrated PostgreSQL database. Every fictional row rolls back.
begin;

create function pg_temp.invite(g uuid, h uuid, given text, surname text, kind text default 'adult', n int default 1)
returns jsonb language sql as $$
  select jsonb_build_object('id', g, 'household_id', h, 'person_type', kind,
    'household_name', 'Fictional ' || h::text, 'group_label', '', 'category', 'Family', 'subcategory', 'Fictional',
    'invited_count', n, 'plus_one', case when n > 1 then true else null end, 'invitation_status', 'sent',
    'first_name', given, 'last_name', surname);
$$;

do $$
declare
  h uuid := gen_random_uuid();
  unused_household uuid := gen_random_uuid();
  adult uuid := gen_random_uuid();
  count_row uuid := gen_random_uuid();
  second uuid := gen_random_uuid();
  extra uuid := gen_random_uuid();
  g1 jsonb := pg_temp.invite(adult, h, 'Fictional', 'Before');
  counts jsonb := pg_temp.invite(count_row, h, '', '', 'count_only', 2);
  g2 jsonb := pg_temp.invite(second, h, 'Sample', 'Missing');
  rsvp uuid;
  result jsonb;
  previous_update timestamptz;
  payload jsonb := '{"adults":[{"firstName":"Fictional","lastName":"Before","attendance":"accepted","dietary":"Test dietary text"},{"firstName":"Sample","lastName":"Missing","attendance":"declined"}],"contact":{"method":"email","value":"example@example.test"},"invitedChildren":1,"attendingChildren":0,"childrenDietary":"","message":""}';
begin
  result := public.sync_sheet_invitations(jsonb_build_array(g1, counts));
  assert (result->>'households_processed')::int = 1;
  assert (select original_invited_count from wedding_private.households where id = h) = 3;
  assert (select invited_adults is null and invited_children is null from wedding_private.households where id = h);
  assert (select plus_one from wedding_private.sheet_invitation_rows where id = count_row);
  assert (select count(*) from wedding_private.invited_adults) = 1;

  result := public.sync_sheet_invitations(jsonb_build_array(counts, g1));
  assert (result->>'adult_records_changed')::int = 0;

  rsvp := public.submit_wedding_rsvp(gen_random_uuid(), payload, repeat('a', 64));
  assert (select matching_status from wedding_private.rsvp_submissions where id = rsvp) = 'unmatched';
  assert (public.export_sheet_rsvps(null)->0->'adults') @>
    '[{"submitted_name":"Fictional Before","guest_id":null},{"submitted_name":"Sample Missing","guest_id":null}]'::jsonb;

  result := public.sync_sheet_invitations(jsonb_build_array(g1, counts, g2));
  assert (result->>'rsvps_rechecked')::int = 1;
  assert (select matching_status from wedding_private.rsvp_submissions where id = rsvp) = 'matched';
  assert (select reasons = '{}' from wedding_private.rsvp_review_queue where submission_id = rsvp);
  assert exists (select 1 from wedding_private.rsvp_review_records where submission_id = rsvp and resolved_at is not null);
  assert (select count(*) from wedding_private.rsvp_adult_responses where submission_id = rsvp and attendance = 'declined') = 1;
  assert (public.export_sheet_rsvps(null)->0->>'contact') = 'example@example.test';

  g1 := jsonb_set(g1, '{last_name}', '"Corrected"');
  result := public.sync_sheet_invitations(jsonb_build_array(g2, counts, g1));
  assert (result->>'adult_records_changed')::int = 1;
  assert (select last_name from wedding_private.invited_adults where id = adult) = 'Corrected';
  assert exists (select 1 from wedding_private.rsvp_adult_responses
    where submission_id = rsvp and matched_guest_id = adult and last_name = 'Before');
  assert (public.export_sheet_rsvps(null)->0->'adults') @>
    jsonb_build_array(jsonb_build_object('submitted_name', 'Fictional Before', 'guest_id', adult));

  -- A private approval is reflected in export, and a later sheet sync leaves it intact.
  select updated_at into previous_update from wedding_private.rsvp_submissions where id = rsvp;
  perform pg_sleep(.001);
  update wedding_private.rsvp_submissions set review_status = 'approved', approved_adults = 1, approved_children = 0
  where id = rsvp;
  result := public.sync_sheet_invitations(jsonb_build_array(g2, counts, g1));
  assert (public.export_sheet_rsvps(null)->0->>'approved_adults') = '1';
  assert (public.export_sheet_rsvps(null)->0->>'review_status') = 'approved';
  assert (public.export_sheet_rsvps(null)->0->>'updated_at')::timestamptz > previous_update;

  result := public.sync_sheet_invitations(jsonb_build_array(g1, g2));
  assert (result->>'missing_rows')::int = 1;
  assert (select original_invited_count from wedding_private.households where id = h) = 4;

  result := public.sync_sheet_invitations(jsonb_build_array(g1, counts, g2, pg_temp.invite(extra, h, 'Sample', 'Missing')));
  assert result->'conflicts'->0->>'code' = 'duplicate_adult_name_in_household';
  assert (select count(*) from wedding_private.invited_adults) = 2;

  result := public.sync_sheet_invitations(jsonb_build_array(g1, counts, g2, pg_temp.invite(extra, unused_household, 'Sample', 'Missing')));
  assert result->'conflicts'->0->>'code' = 'shared_adult_names_across_households';

  assert not has_function_privilege('anon', 'public.sync_sheet_invitations(jsonb)', 'execute');
  assert not has_function_privilege('anon', 'public.export_sheet_rsvps(uuid)', 'execute');
  assert not has_function_privilege('authenticated', 'public.export_sheet_rsvps(uuid)', 'execute');
  assert has_function_privilege('service_role', 'public.export_sheet_rsvps(uuid)', 'execute');
  assert not has_table_privilege('service_role', 'wedding_private.sheet_invitation_rows', 'select');

  insert into wedding_private.households(name, category_id, original_invited_count)
    select 'Legacy fictional household', id, 1 from wedding_private.categories where name = 'Family';
  begin
    perform public.sync_sheet_invitations('[]'::jsonb);
    raise exception 'Legacy invitations should block sync';
  exception when sqlstate 'PT409' then
    null;
  end;
end;
$$;

rollback;
