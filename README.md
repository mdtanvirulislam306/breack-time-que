# BreakTimeQueue

A modern employee break/outside movement management system built with Vue 3, Node.js, Express, SQLite, and Prisma.

## Features

- **Employee Management** — Add, edit, delete, search employees
- **Time Booking** — Book outside time with leave and expected return
- **Auto Time Tracking** — Live duration updates every second
- **Return Module** — Mark returned with late duration calculation
- **Dashboard** — Stats cards, charts, live queue preview
- **Live Outside Queue** — Real-time status with color coding
- **Daily Summary** — End-of-day employee-wise reports
- **History** — Filterable history with Excel/PDF/Print export
- **Reports** — Daily, monthly, late, and frequent outside reports
- **Dark Mode** — Toggle light/dark theme
- **Mobile Responsive** — Works on all screen sizes

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Vue 3, Composition API, Pinia, Tailwind CSS, Day.js |
| Backend | Node.js, Express |
| Database | SQLite |
| ORM | Prisma |
| Charts | Chart.js + vue-chartjs |

## Prerequisites

- Node.js 18+ 
- npm 9+

## Installation

### 1. Clone and install dependencies

```bash
cd break-time-que
npm run install:all
```

### 2. Setup database and seed data

```bash
npm run db:setup
```

This will:
- Create the SQLite database
- Run Prisma migrations
- Seed admin user and sample employees/bookings

### 3. Start development servers

```bash
npm run dev
```

Or start separately:

```bash
# Terminal 1 - Backend (port 3001)
npm run dev:backend

# Terminal 2 - Frontend (port 5173)
npm run dev:frontend
```

### 4. Open the app

Visit **http://localhost:5173**

**Default login:**
- Username: `admin`
- Password: `admin123`

## Project Structure

```
break-time-que/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma    # Database schema
│   │   └── seed.js          # Sample data
│   └── src/
│       ├── controllers/     # Route handlers
│       ├── middleware/      # Auth middleware
│       ├── routes/          # API routes
│       ├── utils/           # Helpers
│       └── server.js        # Entry point
├── frontend/
│   └── src/
│       ├── api/             # Axios client
│       ├── components/      # Reusable UI components
│       ├── layouts/         # App layout
│       ├── router/          # Vue Router
│       ├── stores/          # Pinia stores
│       ├── utils/           # Time & export helpers
│       └── views/           # Page components
└── package.json             # Root scripts
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Admin login |
| GET | `/api/employees` | List employees |
| POST | `/api/employees` | Create employee |
| GET | `/api/bookings/live` | Live outside queue |
| POST | `/api/bookings` | Create booking |
| POST | `/api/bookings/:id/return` | Mark returned |
| GET | `/api/reports/dashboard` | Dashboard stats |
| GET | `/api/reports/daily-summary` | Daily summary |
| GET | `/api/reports/history` | History with filters |
| GET | `/api/reports/monthly` | Monthly report |
| GET | `/api/reports/late` | Late returns report |
| GET | `/api/reports/frequent-outside` | Frequent outside report |

## Environment Variables

Backend `.env`:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-secret-key"
ADMIN_USERNAME="admin"
ADMIN_PASSWORD="admin123"
PORT=3001
```

## Status Values

| Status | Description | Color |
|--------|-------------|-------|
| `scheduled` | Booking created, leave time not yet reached | Gray |
| `outside` | Employee is outside | Blue |
| `near_return` | Within 5 min of expected return | Orange |
| `overdue` | Past expected return time | Red |
| `returned` | Returned on time | Green |
| `late` | Returned after expected time | Red |

## Production Build

```bash
# Build frontend
cd frontend && npm run build

# Start backend
cd backend && npm start
```

Serve the `frontend/dist` folder with any static file server, or configure Express to serve it.

## License

MIT
