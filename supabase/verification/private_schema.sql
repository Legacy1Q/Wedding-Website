-- Run as the database owner against a disposable database after applying the migration.
begin;

do $$
declare
  visitor_role text;
  relation_name text;
  household uuid;
  submission uuid;
  request_key uuid := gen_random_uuid();
  normalized text;
begin
  if (select array_agg(name order by name) from wedding_private.categories)
      is distinct from array['Church', 'Family', 'Friends'] then
    raise exception 'Expected exactly the three category seeds.';
  end if;

  foreach relation_name in array array[
    'categories', 'subcategories', 'households', 'invited_adults',
    'rsvp_submissions', 'rsvp_adult_responses', 'rsvp_review_records'
  ] loop
    if not exists (
      select 1 from pg_class
      where oid = format('wedding_private.%I', relation_name)::regclass and relrowsecurity
    ) then
      raise exception 'RLS is disabled: %', relation_name;
    end if;
    foreach visitor_role in array array['anon', 'authenticated', 'service_role'] loop
      if has_schema_privilege(visitor_role, 'wedding_private', 'usage')
        or has_table_privilege(visitor_role, 'wedding_private.' || relation_name, 'select')
        or has_table_privilege(visitor_role, 'wedding_private.' || relation_name, 'insert')
        or has_table_privilege(visitor_role, 'wedding_private.' || relation_name, 'update')
        or has_table_privilege(visitor_role, 'wedding_private.' || relation_name, 'delete') then
        raise exception 'Unexpected grant: % on %', visitor_role, relation_name;
      end if;
    end loop;
  end loop;

  insert into wedding_private.households(name, category_id, original_invited_count)
    select 'Sample household', id, 4 from wedding_private.categories where name = 'Family'
    returning id into household;
  insert into wedding_private.invited_adults(household_id, first_name, last_name)
    values (household, '  SAMPLE  ', ' Guest ')
    returning normalized_name into normalized;
  if normalized is distinct from 'sample guest' then
    raise exception 'Name normalization failed.';
  end if;

  insert into wedding_private.rsvp_submissions(idempotency_key, contact_email)
    values (request_key, 'guest@example.test')
    returning id into submission;
  insert into wedding_private.rsvp_adult_responses(submission_id, first_name, last_name, attendance)
    values (submission, 'Sample', 'Guest', 'accepted');

  begin
    insert into wedding_private.rsvp_submissions(idempotency_key, contact_phone)
      values (request_key, '202-555-0100');
    raise exception 'A duplicate request key was accepted.';
  exception when unique_violation then null;
  end;

  begin
    insert into wedding_private.rsvp_submissions(idempotency_key, contact_email, contact_phone)
      values (gen_random_uuid(), 'guest@example.test', '202-555-0100');
    raise exception 'Two contact methods were accepted.';
  exception when check_violation then null;
  end;

  begin
    insert into wedding_private.rsvp_submissions(idempotency_key, contact_email, reported_attending_children)
      values (gen_random_uuid(), 'guest@example.test', 1);
    raise exception 'More attending children than invited were accepted.';
  exception when check_violation then null;
  end;

  update wedding_private.rsvp_submissions
    set household_id = household, matching_status = 'matched', review_status = 'approved',
        approved_adults = 1, approved_children = 0
    where id = submission;

  begin
    insert into wedding_private.rsvp_submissions(
      idempotency_key, household_id, contact_email, review_status, approved_adults, approved_children
    ) values (gen_random_uuid(), household, 'guest@example.test', 'approved', 1, 0);
    raise exception 'A second approved RSVP for the household was accepted.';
  exception when unique_violation then null;
  end;
end
$$;

set local role anon;
do $$
begin
  perform 1 from wedding_private.invited_adults;
  raise exception 'Anonymous guest lookup unexpectedly succeeded.';
exception when insufficient_privilege then null;
end
$$;
reset role;

set local role authenticated;
do $$
begin
  perform 1 from wedding_private.rsvp_submissions;
  raise exception 'Ordinary authenticated RSVP lookup unexpectedly succeeded.';
exception when insufficient_privilege then null;
end
$$;
reset role;

rollback;
