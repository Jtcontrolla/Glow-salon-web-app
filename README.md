# Glow Salon

Website for Glow Salon, a hair and beauty salon in Lagos, Nigeria. Built with React, JavaScript, Vite and React Router.

## Pages

- **Home** (`/`) – hero, popular services, why choose us, opening hours and location
- **Services** (`/services`) – all services with prices in Naira (₦) and durations
- **Book Appointment** (`/book-appointment`) – booking request form with validation (frontend only, nothing is saved yet)
- **About** (`/about`) – salon story, mission, values and team
- **Contact** (`/contact`) – phone, email, WhatsApp, opening hours and a map placeholder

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
├── components/   Navbar, Footer, Button, PageHeader, ServiceCard, BookingForm
├── pages/        Home, Services, BookAppointment, About, Contact
├── data/         services.js (sample services), salon.js (contact details, hours)
├── App.jsx       routes
└── index.css     global styles
```

Contact details in `src/data/salon.js` are placeholders until the salon confirms them.
Photos are from [Unsplash](https://unsplash.com).

Supabase (database and login) is planned for a future version.
