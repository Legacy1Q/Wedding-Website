begin;

create table wedding_private.rsvp_rate_windows (
  scope text not null check (scope in ('contact', 'global')),
  bucket text not null,
  window_start timestamptz not null,
  expires_at timestamptz not null,
  submissions integer not null check (submissions > 0),
  primary key (scope, bucket, window_start)
);
create index rsvp_rate_windows_expiry_idx on wedding_private.rsvp_rate_windows (expires_at);
alter table wedding_private.rsvp_rate_windows enable row level security;
revoke all on wedding_private.rsvp_rate_windows from public, anon, authenticated, service_role;

-- Keep the existing intake implementation private. The protected RPC is the only
-- entry point granted to the Edge Function role.
alter function public.submit_wedding_rsvp(uuid, jsonb) rename to submit_wedding_rsvp_unthrottled;
alter function public.submit_wedding_rsvp_unthrottled(uuid, jsonb) set schema wedding_private;
revoke all on function wedding_private.submit_wedding_rsvp_unthrottled(uuid, jsonb)
  from public, anon, authenticated, service_role;

create function public.submit_wedding_rsvp(request_key uuid, payload jsonb, contact_bucket text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  now_utc timestamptz := pg_catalog.clock_timestamp();
  minute_start timestamptz := pg_catalog.date_trunc('minute', now_utc, 'UTC');
  hour_start timestamptz := pg_catalog.date_trunc('hour', now_utc, 'UTC');
begin
  if request_key is null or contact_bucket is null or contact_bucket !~ '^[0-9a-f]{64}$' then
    raise exception using errcode = 'PT400', message = 'Invalid request.';
  end if;

  -- Serialize retries for this key before checking whether they need quota.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(request_key::text, 771316));

  if not exists (
    select 1 from wedding_private.rsvp_submissions where idempotency_key = request_key
  ) then
    insert into wedding_private.rsvp_rate_windows as counter (scope, bucket, window_start, expires_at, submissions)
    values ('global', 'all', minute_start, minute_start + interval '1 minute', 1)
    on conflict (scope, bucket, window_start) do update set submissions = counter.submissions + 1
      where counter.submissions < 120;
    if not found then
      raise exception using errcode = 'PT429', message = 'Too many requests.';
    end if;

    insert into wedding_private.rsvp_rate_windows as counter (scope, bucket, window_start, expires_at, submissions)
    values ('contact', contact_bucket, hour_start, hour_start + interval '1 hour', 1)
    on conflict (scope, bucket, window_start) do update set submissions = counter.submissions + 1
      where counter.submissions < 4;
    if not found then
      raise exception using errcode = 'PT429', message = 'Too many requests.';
    end if;
  end if;

  return wedding_private.submit_wedding_rsvp_unthrottled(request_key, payload);
end;
$$;

revoke all on function public.submit_wedding_rsvp(uuid, jsonb, text) from public, anon, authenticated;
grant execute on function public.submit_wedding_rsvp(uuid, jsonb, text) to service_role;

notify pgrst, 'reload schema';

commit;
