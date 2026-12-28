-- ==========================================================================
-- Glow Salon — Supabase database schema
--
-- How to use: open your Supabase project → SQL Editor → paste this whole
-- file → Run. It is safe to run more than once.
--
-- Tables:   profiles, services, bookings
-- Security: Row Level Security (RLS) is on for every table.
-- ==========================================================================


-- --------------------------------------------------------------------------
-- 1. PROFILES — one row per signed-up user (linked to auth.users)
-- --------------------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text,
  phone       text,
  role        text not null default 'customer' check (role in ('customer', 'admin')),
  created_at  timestamptz not null default now()
);

comment on table public.profiles is 'One profile per auth user. role is customer or admin.';


-- Helper: is the signed-in user an admin?
-- "security definer" lets it read profiles without being blocked by RLS,
-- which avoids policies that loop back on themselves.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;


-- Create a profile automatically when someone signs up.
-- full_name and phone are read from the sign-up metadata, e.g.
--   supabase.auth.signUp({ email, password, options: { data: { full_name, phone } } })
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    left(new.raw_user_meta_data ->> 'full_name', 100),
    left(new.raw_user_meta_data ->> 'phone', 30)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- Stop customers from making themselves admin.
-- Customers can edit their own profile, but only an admin (or you, in the
-- SQL Editor) can change anyone's role.
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role
     and (select auth.uid()) is not null      -- null = SQL Editor / service role
     and not public.is_admin() then
    raise exception 'Only an admin can change a user''s role.';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();


-- --------------------------------------------------------------------------
-- 2. SERVICES — the salon menu with prices in Naira
-- --------------------------------------------------------------------------
create table if not exists public.services (
  id                bigint generated always as identity primary key,
  slug              text not null unique,     -- matches the ids used in the website, e.g. 'knotless-braids'
  category          text not null,
  name              text not null,
  description       text,
  duration_minutes  integer not null check (duration_minutes > 0),
  price_naira       integer not null check (price_naira >= 0),
  created_at        timestamptz not null default now()
);

comment on table public.services is 'Salon services. Prices are whole Naira (₦).';


-- Starting data from the project brief (section 5).
insert into public.services (slug, category, name, description, duration_minutes, price_naira) values
  ('simple-braids',     'Hair Styling',   'Simple Braids',        'Neat, classic braids that are light on the scalp and easy to maintain.',          120,  8000),
  ('knotless-braids',   'Hair Styling',   'Knotless Braids',      'Seamless, tension-free braids with a natural look that lasts for weeks.',         240, 15000),
  ('wig-installation',  'Hair Styling',   'Wig Installation',     'Secure, flawless wig install with a natural hairline and custom styling.',         60, 10000),
  ('wash-styling',      'Hair Styling',   'Hair Wash & Styling',  'A refreshing wash, condition and blow-dry finished in the style you love.',        60,  5000),
  ('deep-conditioning', 'Hair Treatment', 'Deep Conditioning',    'Intense moisture treatment that restores softness, shine and strength.',           60,  7000),
  ('hair-relaxing',     'Hair Treatment', 'Hair Relaxing',        'Gentle relaxer application with scalp protection for smooth, manageable hair.',    90,  8000),
  ('everyday-makeup',   'Makeup',         'Everyday Makeup',      'A soft, polished look for work, brunch, photoshoots or a night out.',              60, 12000),
  ('bridal-makeup',     'Makeup',         'Bridal Makeup',        'Long-wear, camera-ready glam for your big day, tailored to your skin tone.',      120, 50000),
  ('manicure',          'Nail Care',      'Manicure',             'Shaping, cuticle care and polish for clean, beautifully groomed hands.',           45,  5000),
  ('pedicure',          'Nail Care',      'Pedicure',             'A relaxing foot soak, scrub and polish to leave your feet soft and fresh.',        60,  7000),
  ('gel-nails',         'Nail Care',      'Gel Nail Application', 'Glossy, chip-resistant gel nails in your choice of colour or design.',             90, 10000)
on conflict (slug) do nothing;


-- --------------------------------------------------------------------------
-- 3. BOOKINGS — appointment requests made by signed-in customers
-- --------------------------------------------------------------------------
create table if not exists public.bookings (
  id            bigint generated always as identity primary key,
  user_id       uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  service_id    bigint not null references public.services (id) on delete restrict,
  booking_date  date not null,
  booking_time  time not null,
  notes         text,
  status        text not null default 'pending'
                  check (status in ('pending', 'confirmed', 'completed', 'cancelled')),
  created_at    timestamptz not null default now(),

  -- Same rules as the website form: hourly slots 9 AM – 6 PM, closed on Sundays.
  constraint bookings_time_slot check (
    booking_time between time '09:00' and time '18:00'
    and extract(minute from booking_time) = 0
  ),
  constraint bookings_not_sunday check (extract(dow from booking_date) <> 0)
);

comment on table public.bookings is 'Appointment requests. status: pending, confirmed, completed or cancelled.';

create index if not exists bookings_user_id_idx    on public.bookings (user_id);
create index if not exists bookings_service_id_idx on public.bookings (service_id);
create index if not exists bookings_date_idx       on public.bookings (booking_date);


-- --------------------------------------------------------------------------
-- 4. ROW LEVEL SECURITY
-- With RLS on, nothing is allowed unless a policy below allows it.
-- --------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.services enable row level security;
alter table public.bookings enable row level security;

-- Table access for the website's API roles (RLS still filters the rows).
-- Supabase grants ALL (including TRUNCATE, which RLS doesn't check) by
-- default, so start from nothing and add back only what the site uses.
revoke all on public.profiles, public.services, public.bookings from anon, authenticated;
grant select                         on public.services to anon, authenticated;
grant insert, update, delete         on public.services to authenticated;
grant select                         on public.profiles to authenticated;
grant update (full_name, phone)      on public.profiles to authenticated;
grant select, insert                 on public.bookings to authenticated;
grant update (status)                on public.bookings to authenticated;

-- Functions: only signed-in users may call is_admin(); the trigger
-- functions only run automatically, so nobody may call them directly.
revoke execute on function public.is_admin()             from public, anon;
grant  execute on function public.is_admin()             to authenticated;
revoke execute on function public.handle_new_user()      from public, anon, authenticated;
revoke execute on function public.protect_profile_role() from public, anon, authenticated;

-- Size limits, so nobody can fill the database with huge text.
alter table public.profiles drop constraint if exists profiles_full_name_length;
alter table public.profiles add  constraint profiles_full_name_length check (char_length(full_name) <= 100);
alter table public.profiles drop constraint if exists profiles_phone_length;
alter table public.profiles add  constraint profiles_phone_length     check (char_length(phone) <= 30);
alter table public.bookings drop constraint if exists bookings_notes_length;
alter table public.bookings add  constraint bookings_notes_length     check (char_length(notes) <= 1000);


-- ---- profiles ------------------------------------------------------------
drop policy if exists "Users can view their own profile" on public.profiles;
create policy "Users can view their own profile"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()) or public.is_admin());   -- admins can see customer names on bookings

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));
-- No insert policy: profiles are created by the sign-up trigger.
-- No delete policy: a profile is removed when its auth user is deleted.


-- ---- services ------------------------------------------------------------
drop policy if exists "Anyone can view services" on public.services;
create policy "Anyone can view services"
  on public.services for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can add services" on public.services;
create policy "Admins can add services"
  on public.services for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update services" on public.services;
create policy "Admins can update services"
  on public.services for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete services" on public.services;
create policy "Admins can delete services"
  on public.services for delete
  to authenticated
  using (public.is_admin());


-- ---- bookings ------------------------------------------------------------
drop policy if exists "Customers can create their own bookings" on public.bookings;
create policy "Customers can create their own bookings"
  on public.bookings for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
    and status = 'pending'               -- customers can't pre-confirm their own booking
    and booking_date >= current_date     -- no bookings in the past
  );

drop policy if exists "Customers see their own bookings, admins see all" on public.bookings;
create policy "Customers see their own bookings, admins see all"
  on public.bookings for select
  to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

drop policy if exists "Admins can update all bookings" on public.bookings;
create policy "Admins can update all bookings"
  on public.bookings for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
-- No delete policy: bookings are cancelled (status = 'cancelled'), not deleted.


-- --------------------------------------------------------------------------
-- 5. MY BOOKINGS (CANCEL) AND TAKEN TIME SLOTS  (also in migrations/002)
-- --------------------------------------------------------------------------

-- 5a. One booking per date and time.
-- Cancelled bookings don't count, so a cancelled slot can be booked again.
-- Note: this fails if two active bookings already share a date and time;
-- cancel one of them first.
create unique index if not exists bookings_one_per_slot
  on public.bookings (booking_date, booking_time)
  where status <> 'cancelled';


-- 5b. Which times are already taken on a date?
-- Customers can only read their own bookings (RLS), so this function returns
-- just the taken times — no names or other details — for everyone's bookings.
create or replace function public.get_taken_slots(p_date date)
returns setof time
language sql
stable
security definer
set search_path = ''
as $$
  select booking_time
  from public.bookings
  where booking_date = p_date
    and status <> 'cancelled'
  order by booking_time;
$$;

revoke execute on function public.get_taken_slots(date) from public, anon;
grant execute on function public.get_taken_slots(date) to authenticated;


-- 5c. Let a customer cancel their own upcoming booking.
-- This is the only change customers can make to a booking: they can't edit
-- the date, time, service or set any other status.
create or replace function public.cancel_booking(p_booking_id bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.bookings
  set status = 'cancelled'
  where id = p_booking_id
    and user_id = (select auth.uid())
    and status in ('pending', 'confirmed')
    and booking_date >= current_date;

  if not found then
    raise exception 'This booking can no longer be cancelled.'
      using errcode = 'P0001';
  end if;
end;
$$;

revoke execute on function public.cancel_booking(bigint) from public, anon;
grant execute on function public.cancel_booking(bigint) to authenticated;


-- --------------------------------------------------------------------------
-- 6. MAKING YOUR FIRST ADMIN
-- Sign up on the website first, then run this in the SQL Editor with your email:
--
--   update public.profiles
--   set role = 'admin'
--   where id = (select id from auth.users where email = 'you@example.com');
-- --------------------------------------------------------------------------
