# Glow&Go IV

A booking app for a mobile IV therapy service. Patients pick a drip, a nurse and a time, and the nurse comes to them. Nurses and admins get their own dashboards.

This is a portfolio project. The clinic, nurses and treatments are made up, and nothing here is medical advice.

![Home page](docs/home.png)

| Booking a visit | Nurse dashboard |
| --- | --- |
| ![Booking page](docs/booking.png) | ![Nurse dashboard](docs/nurse.png) |

## Features

**Patients**
- Browse treatments and nurses, then book an open slot in the next two weeks
- Choices are kept in the URL, so logging in halfway through doesn't lose them
- View and cancel visits, and pay online with Stripe (optional)

**Nurses**
- See upcoming visits with the address and health notes, and mark them completed
- Track earnings, edit their public profile, and pause new bookings

**Admins**
- See every appointment and overall earnings
- Add nurses, and add, edit or hide treatments

## Built with

React 19, React Router, Tailwind CSS 4 and Vite on the front end. Node.js, Express 5 and MongoDB (Mongoose) on the back end, with JWT logins, Zod validation and Stripe Checkout.

## Run it locally

You need Node.js 22 or newer. You don't need to install MongoDB.

```bash
npm run setup
npm run dev
```

Open http://localhost:5173. The first start downloads a small MongoDB for the temporary demo database, which is reset each time the server restarts.

| Role | Email | Password |
| --- | --- | --- |
| Patient | patient@example.com | glowgo123 |
| Nurse | maya@example.com | glowgo123 |
| Admin | admin@example.com | glowgo123 |

To keep data between restarts, copy `backend/.env.example` to `backend/.env`, set `MONGODB_URI`, and run `npm run seed --prefix backend` once. The same file has the settings for Stripe and the time zone.

## Tests

```bash
npm test
```

The API tests run against a real temporary MongoDB. They cover permissions, simultaneous bookings, cancellations and payments (using a stand-in for Stripe).

## How double booking is prevented

Checking whether a slot is free and then saving leaves a gap where two people can both get it. Instead, a unique index in MongoDB covers nurse, date and time for every appointment that isn't cancelled. If two requests arrive together, the database accepts one, and the other person is asked to pick a new time.

## Deploying

The API can also serve the built website, so one Node.js host is enough:

1. Set `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `FRONTEND_URL`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
2. Build with `npm run setup && npm run build`. If the host skips dev dependencies in production, use `npm run setup --include=dev`.
3. Start with `npm start`.

A new production database starts empty. Log in as the admin to add nurses and treatments.

## Project structure

```
backend/    API, database models, demo data and tests
frontend/   React website, including the staff dashboards
```

## Credits

Inspired by GreatStack's [doctor appointment tutorial](https://youtu.be/eRTTlS0zaW8), reworked into a home-visit IV therapy service with its own design, booking flow and API.
