# ✂ Sharp & Clean — Barbershop Booking App

A full-stack booking app with a **client booking flow** and a **barber dashboard**.
Bookings are saved to `data/db.json` on your computer — no internet or cloud needed.

---

## Quick Start

### Requirements
- [Node.js](https://nodejs.org/) v18 or newer (you probably already have it)

### 1. Install dependencies (run once)
Open a terminal in this folder and run:
```bash
npm run install:all
```

### 2. Start the app
```bash
npm run dev
```

This starts both the backend and frontend simultaneously. Open your browser to:

- **Client booking page:** http://localhost:3000
- **Barber dashboard:** http://localhost:3000 → click "Barber Dashboard"
- **API directly:** http://localhost:3001/api/bookings

---

## How it works

```
barbershop/
├── client/          ← React frontend (runs on port 3000)
│   └── src/
│       ├── App.jsx              ← Nav + view switching
│       ├── api.js               ← Talks to the backend
│       └── components/
│           ├── ClientView.jsx   ← Customer booking flow
│           └── BarberView.jsx   ← Barber dashboard
│
├── server/
│   └── index.js     ← Express API (runs on port 3001)
│
└── data/
    └── db.json      ← All bookings saved here (persistent!)
```

## Features

### Client Side
- Pick a service (Haircut, Beard Trim, Haircut + Beard, Hot Towel Shave)
- Browse 7 days of availability
- Taken slots are automatically greyed out
- Enter name + phone, confirm booking

### Barber Dashboard
- Stats: today's count, today's revenue, weekly total
- Browse any day of the week
- See all bookings in time order
- Cancel upcoming bookings
- Refresh button to pull latest bookings

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/bookings | All bookings |
| GET | /api/bookings/:date | Bookings for a date (YYYY-MM-DD) |
| POST | /api/bookings | Create a booking |
| DELETE | /api/bookings/:id | Cancel a booking |

---

## Next Steps (when you're ready)

- **Add barber login** — protect the dashboard with a PIN or password
- **Add more barbers** — extend the data model to support multiple staff
- **SMS reminders** — use Twilio to text clients before their appointment
- **Online payments** — add Stripe for deposits
- **Move to a real database** — swap `db.json` for Supabase or PostgreSQL for multi-device sync
