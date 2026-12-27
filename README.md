# Glow Salon

Website for Glow Salon, a hair and beauty salon in Lagos, Nigeria. Built with React, JavaScript, Vite, React Router and Supabase (database and login).

## Pages

- **Home** (`/`) – hero, popular services, why choose us, opening hours and location
- **Services** (`/services`) – all services with prices in Naira (₦) and durations
- **Book Appointment** (`/book-appointment`) – booking form for logged-in customers; saves to Supabase and greys out taken time slots
- **About** (`/about`) – salon story, mission, values and team
- **Contact** (`/contact`) – phone, email, WhatsApp, opening hours and a map placeholder
- **Sign Up / Log In** (`/signup`, `/login`) – customer accounts with Supabase Auth
- **My Bookings** (`/my-bookings`) – a customer's upcoming and past bookings, with cancel
- **Admin Dashboard** (`/admin`) – admins only: summary cards, all bookings, filters and status changes

## Set up Supabase

1. Create a Supabase project.
2. In the SQL Editor, run `supabase/schema.sql` (tables, security rules and starting services).
   If your database was created before the My Bookings update, also run
   `supabase/migrations/002_my_bookings_and_time_slots.sql`.
3. Copy `.env.example` to `.env.local` and fill in your Project URL and publishable key.
   `.env.local` is git-ignored, so your keys are never uploaded.
4. To make yourself an admin, sign up on the site, then run in the SQL Editor:

   ```sql
   update public.profiles set role = 'admin'
   where id = (select id from auth.users where email = 'you@example.com');
   ```

## Run it locally

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

## Build

```bash
npm run build
```

## Project structure

```
src/
├── components/   Navbar, Footer, Button, PageHeader, ServiceCard, BookingForm, AdminRoute…
├── pages/        Home, Services, BookAppointment, About, Contact, SignUp, LogIn, MyBookings, AdminDashboard
├── context/      AuthContext (who is logged in, their profile and role)
├── lib/          supabaseClient, useServices, date helpers
├── data/         services.js (photos and display helpers), salon.js (contact details, hours)
├── App.jsx       routes
└── index.css     global styles
supabase/
├── schema.sql    full database setup
└── migrations/   updates for existing databases
```

Contact details in `src/data/salon.js` are placeholders until the salon confirms them.
Photos are from [Unsplash](https://unsplash.com).
