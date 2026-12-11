begin;

create schema wedding_private;
revoke all on schema wedding_private from public, anon, authenticated, service_role;

create table wedding_private.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (name ~ '[^[:space:]]')
);

create table wedding_private.subcategories (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references wedding_private.categories (id),
  name text not null check (name ~ '[^[:space:]]'),
  unique (category_id, id),
  unique (category_id, name)
);

create table wedding_private.households (
  id uuid primary key default gen_random_uuid(),
  name text not null check (name ~ '[^[:space:]]'),
  category_id uuid not null references wedding_private.categories (id),
  subcategory_id uuid,
  original_invited_count integer not null check (original_invited_count >= 0),
  invited_adults integer,
  invited_children integer,
  invitation_status text not null default 'pending'
    check (invitation_status in ('pending', 'sent', 'cancelled')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (category_id, subcategory_id) references wedding_private.subcategories (category_id, id),
  constraint household_invitation_limits check (
    (invited_adults is null or invited_adults between 0 and original_invited_count)
    and (invited_children is null or invited_children between 0 and original_invited_count)
    and (invited_adults is null or invited_children is null
      or invited_adults::bigint + invited_children = original_invited_count)
  )
);

create table wedding_private.invited_adults (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references wedding_private.households (id),
  first_name text not null check (char_length(first_name) <= 100 and first_name ~ '[^[:space:]]'),
  last_name text not null check (char_length(last_name) <= 100 and last_name ~ '[^[:space:]]'),
  normalized_name text generated always as (
    lower(btrim(regexp_replace(first_name || ' ' || last_name, '[[:space:]]+', ' ', 'g')))
  ) stored
);

create table wedding_private.rsvp_submissions (
  id uuid primary key default gen_random_uuid(),
  idempotency_key uuid not null unique,
  household_id uuid references wedding_private.households (id),
  contact_email text,
  contact_phone text,
  reported_invited_children integer not null default 0,
  reported_attending_children integer not null default 0,
  children_dietary_restrictions text check (char_length(children_dietary_restrictions) <= 1000),
  personal_message text check (char_length(personal_message) <= 2000),
  matching_status text not null default 'pending'
    check (matching_status in ('pending', 'matched', 'unmatched', 'ambiguous')),
  review_status text not null default 'pending'
    check (review_status in ('pending', 'needs_review', 'approved', 'rejected')),
  approved_adults integer,
  approved_children integer,
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint rsvp_single_contact check (
    num_nonnulls(contact_email, contact_phone) = 1
    and (contact_email is null or (char_length(contact_email) <= 254 and contact_email ~ '[^[:space:]]'))
    and (contact_phone is null or (char_length(contact_phone) <= 40 and contact_phone ~ '[^[:space:]]'))
  ),
  constraint rsvp_reported_children check (
    reported_invited_children >= 0
    and reported_attending_children between 0 and reported_invited_children
    and (reported_attending_children > 0 or children_dietary_restrictions is null)
  ),
  constraint rsvp_match_has_household check (matching_status <> 'matched' or household_id is not null),
  constraint rsvp_approved_attendance check (
    (review_status = 'approved' and household_id is not null
      and approved_adults is not null and approved_adults >= 0
      and approved_children is not null and approved_children between 0 and reported_attending_children)
    or (review_status <> 'approved' and approved_adults is null and approved_children is null)
  )
);

create table wedding_private.rsvp_adult_responses (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references wedding_private.rsvp_submissions (id),
  matched_guest_id uuid references wedding_private.invited_adults (id),
  first_name text not null check (char_length(first_name) <= 100 and first_name ~ '[^[:space:]]'),
  last_name text not null check (char_length(last_name) <= 100 and last_name ~ '[^[:space:]]'),
  attendance text not null check (attendance in ('accepted', 'declined')),
  dietary_restrictions text check (
    dietary_restrictions is null or (attendance = 'accepted' and char_length(dietary_restrictions) <= 1000)
  ),
  unique (submission_id, matched_guest_id)
);

create table wedding_private.rsvp_review_records (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references wedding_private.rsvp_submissions (id),
  reason text not null check (reason ~ '[^[:space:]]'),
  decision text,
  notes text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create index households_category_subcategory_idx on wedding_private.households (category_id, subcategory_id);
create index invited_adults_household_idx on wedding_private.invited_adults (household_id);
-- Names can repeat. The matching service must surface ambiguities.
create index invited_adults_normalized_name_idx on wedding_private.invited_adults (normalized_name);
create index rsvp_household_idx on wedding_private.rsvp_submissions (household_id);
create index rsvp_review_queue_idx on wedding_private.rsvp_submissions (review_status, submitted_at);
create unique index rsvp_one_approval_per_household_idx
  on wedding_private.rsvp_submissions (household_id)
  where review_status = 'approved';
create index rsvp_adult_responses_matched_guest_idx on wedding_private.rsvp_adult_responses (matched_guest_id);
create index rsvp_review_records_submission_idx on wedding_private.rsvp_review_records (submission_id);

-- No browser policies or server API grants until a reviewed intake function exists.
alter table wedding_private.categories enable row level security;
alter table wedding_private.subcategories enable row level security;
alter table wedding_private.households enable row level security;
alter table wedding_private.invited_adults enable row level security;
alter table wedding_private.rsvp_submissions enable row level security;
alter table wedding_private.rsvp_adult_responses enable row level security;
alter table wedding_private.rsvp_review_records enable row level security;
revoke all on all tables in schema wedding_private from public, anon, authenticated, service_role;

insert into wedding_private.categories (name) values ('Church'), ('Friends'), ('Family');

commit;
