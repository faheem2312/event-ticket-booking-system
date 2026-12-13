# Vita — Event Ticket Booking System

A full-stack **Event Ticket Booking System** (**Vita**) built using Test-Driven Development (TDD), clean layered architecture, PostgreSQL persistence, and a high-contrast React + Tailwind CSS single-page application.

---

## Live Demo

- **Frontend (Vercel):** https://vita-event-booking.vercel.app
- **Backend API Health (Render Docker):** https://vita-api-y9ko.onrender.com/api/health
- **Demo Accounts:**
  - **User:** `demo@eventbooking.local` / `Demo@123456`
  - **Admin:** `admin@eventbooking.local` / `Admin@123456`

*(Note: The backend runs on Render's free tier, so the first request after 15 minutes of inactivity may take ~30–50 seconds to cold-start.)*

---

## Features

### User Features
- **Authentication:** Secure JWT registration & login (`bcryptjs` password hashing, role-locked signup, and quick demo credential autofill) over a 1080p concert video backdrop.
- **Upcoming Events Discovery:** Featured Event spotlight, 16 seeded shows across top 10 Indian metro cities with custom posters, date chips, `FAST FILLING` / `SOLD OUT` / `STARTED` indicators, and client-side sorting.
- **Search & Smart Autocomplete:** Instant category quick-filter chips (`All Events`, `Concerts`, `Conferences`, `Sports`, `Theatre`), live PostgreSQL `pg_trgm` **Search events**, **City**, & **Venue** autocomplete dropdowns, plus date range and price range filters.
- **Atomic Ticket Booking:** Quick ticket quantity presets (`1`, `2`, `4`, `6`) and stepper inside a PostgreSQL transaction that prevents concurrent overselling and snapshots `totalPrice` at the time of booking.
- **My Bookings & Cancellation:** Digital perforated e-ticket passes with `CONFIRMED` / `CANCELLED` status and two-step inline cancellation for eligible upcoming bookings to return seats to inventory.

### Admin Features
- **Admin Studio:** Role-protected dashboard (`ADMIN` only) with summary KPI cards (`Total Events`, `Upcoming`, `Available Seats`, `Sold Out`), event create/edit/delete with unique `eventCode` enforcement, and `+ Seats` inventory replenishment.

---

## Tech Stack

- **Backend:** Node.js, TypeScript, Express 5, Prisma ORM, PostgreSQL 17, Zod, JWT (`jsonwebtoken`), `bcryptjs`
- **Testing:** Jest, `ts-jest`, Supertest (against an isolated `event_booking_test` PostgreSQL database)
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, React Router, Lucide Icons

---

## Local Setup & Running Locally

### Prerequisites
- **Node.js** (LTS v20+) and **npm**
- **PostgreSQL** (v15+) running on `localhost:5432`
- **Git**

### 1. Create PostgreSQL User & Databases
Connect via `psql` as superuser (`postgres`):

```sql
CREATE USER app_user WITH PASSWORD 'postgres';
CREATE DATABASE event_booking OWNER app_user;
CREATE DATABASE event_booking_test OWNER app_user;
GRANT ALL PRIVILEGES ON DATABASE event_booking TO app_user;
GRANT ALL PRIVILEGES ON DATABASE event_booking_test TO app_user;
ALTER USER app_user CREATEDB;
```

### 2. Configure Backend & Run Migrations
```powershell
cd backend
npm install
```

Create `backend/.env` based on `.env.example`:

```env
DATABASE_URL="postgresql://app_user:postgres@localhost:5432/event_booking?schema=public"
TEST_DATABASE_URL="postgresql://app_user:postgres@localhost:5432/event_booking_test?schema=public"
JWT_SECRET="replace-with-a-long-random-secret"
JWT_EXPIRES_IN="1d"
PORT=4000
CLIENT_ORIGIN="http://localhost:5173"
```

Run Prisma migrations and seed sample data:

```powershell
npx prisma generate
npx prisma migrate deploy
npm run seed
```

> **Seeded Accounts:**
> - **Admin:** `admin@eventbooking.local` / `Admin@123456`
> - **Demo User:** `demo@eventbooking.local` / `Demo@123456`

Start the backend API server (`http://localhost:4000`):

```powershell
npm run dev
```

### 3. Configure & Start Frontend
In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser (Vite proxies `/api/*` requests to `http://localhost:4000`).

---

## Running Tests

Ensure `event_booking_test` has migrations applied:

```powershell
cd backend
$env:DATABASE_URL="postgresql://app_user:postgres@localhost:5432/event_booking_test?schema=public"
npx prisma migrate deploy
npm run test:coverage
```

See [TEST_REPORT.md](./TEST_REPORT.md) for the full suite breakdown (**4 suites, 44/44 tests passing, 92.83% statement coverage**).

---

## API Overview

| Method & Path | Access | Description |
|---|---|---|
| `GET /`, `HEAD /` | Public | Root service metadata probe |
| `GET /api/health` | Public | API & PostgreSQL health check |
| `POST /api/auth/register` | Public | Register a new `USER` account |
| `POST /api/auth/login` | Public | Authenticate & receive JWT |
| `GET /api/auth/me` | Protected | Get authenticated user profile |
| `GET /api/events` | Protected | List upcoming events (`?includePast=true` optional) |
| `GET /api/events/search` | Protected | Search by `name`, `city`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice` |
| `GET /api/events/suggestions` | Protected | Live PostgreSQL `pg_trgm` city, venue & event name autocomplete (`?q=...&city=...`) |
| `POST /api/events` | Admin | Create an event (unique `eventCode`) |
| `PUT /api/events/:id` | Admin | Update event details |
| `DELETE /api/events/:id` | Admin | Delete an event |
| `POST /api/events/:id/book` | Protected | Book tickets (`{ "tickets": number }`) |
| `POST /api/events/:id/add-seats` | Admin | Add seats (`{ "seats": number }`) |
| `GET /api/bookings/me` | Protected | View logged-in user's bookings |
| `POST /api/bookings/:id/cancel` | Owner | Cancel booking before event starts & return seats |

---

## Docker & Cloud Deployment

### Local Docker Compose (Backend + PostgreSQL 17)

```powershell
docker compose up --build -d
```

The backend container (`backend/Dockerfile`) automatically runs `prisma migrate deploy`, optionally seeds sample data when `SEED_ON_BOOT=true`, and exposes `http://localhost:4000/api/health`.

### Cloud Deployment (Render Docker + Vercel Frontend)

1. **Backend + PostgreSQL (`Render`):**
   - Create a Blueprint or Docker Web Service using [render.yaml](./render.yaml) and [backend/Dockerfile](./backend/Dockerfile).
   - Once the frontend URL is ready, set `CLIENT_ORIGIN` on `vita-api` to your deployed frontend URL (comma-separated for multiple origins).
2. **Frontend (`Vercel`):**
   - Import the repo with **Root Directory** set to `frontend` ([vercel.json](./frontend/vercel.json) handles SPA route rewrites).
   - Set environment variable `VITE_API_URL` to your deployed backend URL (for example `https://vita-api.onrender.com`, without `/api`).

---

## Screenshots

### Login & Registration (Live Concert Backdrop)
![Vita Login with Concert Video Background](docs/screenshots/auth-login.png)

### Upcoming Events Dashboard & Search
![Upcoming Events Search Hero](docs/screenshots/events-search-hero.png)

### Event Cards & Availability States
![Event Cards and Sold Out State](docs/screenshots/events-cards.png)

### Admin Studio
![Admin Studio Event Management](docs/screenshots/admin-studio.png)

### Mobile Responsive View
![Vita Mobile Responsive View](docs/screenshots/mobile-view.png)

---

## My AI Usage

### AI Tools Used
- **Antigravity (Google Gemini):** Used as an interactive pair-programming assistant throughout the kata, with full raw session logs preserved in `prompts/`.

### How I Used AI
- **Step-by-step TDD Planning & Guardrails:** Planned the architecture incrementally (PostgreSQL schema, layered `routes -> controllers -> services -> Prisma`, centralized error handling) and enforced a strict **Red -> Green** commit cadence for every backend module (`health`, `auth`, `events`, `bookings`).
- **Test Generation & Edge Cases:** Co-designed integration tests in Jest + Supertest covering concurrent booking oversell protection, `totalPrice` historical snapshots, past-event guards, double-cancellation prevention, and role-based access control (`401`/`403`).
- **Frontend Implementation & Verification:** Scaffolded and iteratively refined the React + TypeScript + Tailwind SPA (`Vita` — Black & Neon Lime entertainment theme), verified production builds (`tsc -b && vite build`), and ran live browser walkthroughs against the running Express + PostgreSQL backend to confirm zero console errors and capture screenshots.
- **Containerization & Cloud Deployment:** Built a multi-stage `backend/Dockerfile` (`node:22-slim`, Prisma client generation, `migrate deploy`, optional `SEED_ON_BOOT`), `docker-compose.yml`, and `render.yaml` blueprint alongside Vercel SPA rewrites (`frontend/vercel.json`) and comma-separated multi-origin CORS configuration.

### Reflection on Workflow Impact
Using AI inside a disciplined TDD workflow accelerated boilerplate setup (Prisma schema, Zod schemas, Tailwind component structure) while keeping business logic strictly verified by failing-first integration tests. Working gradually—reviewing each step, checking TypeScript diagnostics in VS Code, and committing Red and Green phases manually—kept full ownership and clarity over every design decision, especially around transactional concurrency (`updateMany` with `seatsAvailable >= tickets`) and security defaults (preventing client-supplied `ADMIN` role escalation on registration).
