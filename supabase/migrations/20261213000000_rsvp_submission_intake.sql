begin;

alter table wedding_private.rsvp_submissions add column request_hash bytea;

-- Edge Functions call this privileged entry point after validating the request.
-- The private schema remains outside the exposed Data API schemas.
create function public.submit_wedding_rsvp(request_key uuid, payload jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  receipt uuid;
  saved_hash bytea;
  incoming_hash bytea := pg_catalog.sha256(pg_catalog.convert_to(payload::text, 'UTF8'));
begin
  select id, request_hash into receipt, saved_hash
  from wedding_private.rsvp_submissions where idempotency_key = request_key;

  if found then
    if saved_hash is distinct from incoming_hash then
      raise exception using errcode = 'PT409', message = 'The request key was already used.';
    end if;
    return receipt;
  end if;

  if pg_catalog.clock_timestamp() >= (timestamp '2027-03-08 00:00:00' at time zone 'America/New_York') then
    raise exception using errcode = 'PT410', message = 'RSVPs are closed.';
  end if;

  if request_key is null or pg_catalog.jsonb_typeof(payload->'adults') is distinct from 'array' then
    raise exception using errcode = 'PT400', message = 'Invalid RSVP.';
  end if;
  if pg_catalog.jsonb_array_length(payload->'adults') not between 1 and 50 then
    raise exception using errcode = 'PT400', message = 'Invalid guest count.';
  end if;

  insert into wedding_private.rsvp_submissions (
    idempotency_key, request_hash, contact_email, contact_phone,
    reported_invited_children, reported_attending_children,
    children_dietary_restrictions, personal_message
  ) values (
    request_key, incoming_hash,
    case when payload#>>'{contact,method}' = 'email' then payload#>>'{contact,value}' end,
    case when payload#>>'{contact,method}' = 'phone' then payload#>>'{contact,value}' end,
    (payload->>'invitedChildren')::integer, (payload->>'attendingChildren')::integer,
    nullif(payload->>'childrenDietary', ''), nullif(payload->>'message', '')
  )
  on conflict (idempotency_key) do nothing
  returning id into receipt;

  if receipt is null then
    -- A concurrent retry inserted the row while this request was waiting.
    select id, request_hash into strict receipt, saved_hash
    from wedding_private.rsvp_submissions where idempotency_key = request_key;
    if saved_hash is distinct from incoming_hash then
      raise exception using errcode = 'PT409', message = 'The request key was already used.';
    end if;
    return receipt;
  end if;

  insert into wedding_private.rsvp_adult_responses (
    submission_id, first_name, last_name, attendance, dietary_restrictions
  )
  select receipt, adult->>'firstName', adult->>'lastName',
         adult->>'attendance', nullif(adult->>'dietary', '')
  from pg_catalog.jsonb_array_elements(payload->'adults') as items(adult);

  return receipt;
end;
$$;

revoke all on function public.submit_wedding_rsvp(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.submit_wedding_rsvp(uuid, jsonb) to service_role;

commit;
