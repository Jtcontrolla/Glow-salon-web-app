-- ==========================================================================
-- Glow Salon — update 003: pre-launch security hardening
--
-- Run this once in Supabase → SQL Editor. Safe to run more than once.
-- If you have NOT run 002_my_bookings_and_time_slots.sql yet, run 002 first.
-- (schema.sql already contains these changes for new projects.)
-- ==========================================================================


-- 1. Table permissions: give the website only what it uses.
-- Supabase gives every new table ALL permissions by default, including
-- TRUNCATE (empty the whole table), which Row Level Security does not check.
-- Start from nothing, then add back only what the site needs.
revoke all on public.profiles, public.services, public.bookings from anon, authenticated;

grant select on public.services to anon, authenticated;
grant insert, update, delete on public.services to authenticated;      -- RLS: admins only

grant select on public.profiles to authenticated;                       -- RLS: own row, or admin
grant update (full_name, phone) on public.profiles to authenticated;    -- only these two columns

grant select, insert on public.bookings to authenticated;               -- RLS: own rows, or admin
grant update (status) on public.bookings to authenticated;              -- RLS: admins only


-- 2. Database functions: only signed-in users may call the ones the site uses.
-- New functions can be called by everyone by default, including visitors
-- who are not logged in.
revoke execute on function public.is_admin()               from public, anon;
grant  execute on function public.is_admin()               to authenticated;

-- These only run automatically (on sign-up / profile change); nobody needs
-- to call them directly. Triggers keep working after this.
revoke execute on function public.handle_new_user()        from public, anon, authenticated;
revoke execute on function public.protect_profile_role()   from public, anon, authenticated;

-- Created by Supabase's "auto-enable RLS" setting. It also only runs
-- automatically, so the website roles don't need to call it.
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end $$;


-- 3. Sign-up: cut very long names/phones from sign-up data to fit the limits below.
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
revoke execute on function public.handle_new_user() from public, anon, authenticated;


-- 4. Size limits, so nobody can fill the database with huge text.
alter table public.profiles drop constraint if exists profiles_full_name_length;
alter table public.profiles add  constraint profiles_full_name_length check (char_length(full_name) <= 100);
alter table public.profiles drop constraint if exists profiles_phone_length;
alter table public.profiles add  constraint profiles_phone_length     check (char_length(phone) <= 30);
alter table public.bookings drop constraint if exists bookings_notes_length;
alter table public.bookings add  constraint bookings_notes_length     check (char_length(notes) <= 1000);
