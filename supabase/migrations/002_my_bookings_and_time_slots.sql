-- ==========================================================================
-- Glow Salon — update 002: My Bookings (cancel) and taken time slots
--
-- Run this once in Supabase → SQL Editor, after schema.sql.
-- (schema.sql already contains these changes for new projects.)
-- Safe to run more than once.
-- ==========================================================================


-- 1. One booking per date and time.
-- Cancelled bookings don't count, so a cancelled slot can be booked again.
-- Note: this fails if two active bookings already share a date and time;
-- cancel one of them first.
create unique index if not exists bookings_one_per_slot
  on public.bookings (booking_date, booking_time)
  where status <> 'cancelled';


-- 2. Which times are already taken on a date?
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


-- 3. Let a customer cancel their own upcoming booking.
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
