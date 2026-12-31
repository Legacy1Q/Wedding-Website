begin;

create or replace function public.export_sheet_rsvps(after_id uuid default null)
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
      'id', a.id, 'guest_id', a.matched_guest_id, 'attendance', a.attendance, 'dietary', a.dietary_restrictions,
      'submitted_name', concat_ws(' ', a.first_name, a.last_name)
    ) order by a.id), '[]'::jsonb)
    from wedding_private.rsvp_adult_responses a where a.submission_id = s.id)
  ) order by s.id), '[]'::jsonb) from page s;
$$;

revoke all on function public.export_sheet_rsvps(uuid) from public, anon, authenticated;
grant execute on function public.export_sheet_rsvps(uuid) to service_role;

notify pgrst, 'reload schema';
commit;
