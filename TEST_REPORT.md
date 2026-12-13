# Test Report — Event Ticket Booking System

## Backend Integration & API Test Suite

- **Runner:** Jest (`jest --runInBand --coverage`) + Supertest
- **Database:** Isolated PostgreSQL test database (`event_booking_test`)
- **Result:** **4 test suites passed, 44 / 44 tests passed**

### Suite Breakdown

| Test Suite | Scope Covered | Status |
|---|---|---|
| `tests/health.test.ts` | Express bootstrap, root `GET /` & `HEAD /` probe, & PostgreSQL `SELECT 1` connectivity (`GET /api/health`) | Passed |
| `tests/auth.test.ts` | Registration (`201`, role lock `USER`, duplicate `409`, validation `400`), Login (`200`, `401`), `GET /api/auth/me` (`200`, `401`) | Passed |
| `tests/events.test.ts` | Admin CRUD (`POST`, `PUT`, `DELETE`), unique `eventCode` (`409`), `imageUrl` validation (`400`), role guards (`403`/`401`), chronological upcoming events, multi-criteria search & query validation (`400`), `city`+`venue` filtering, and `GET /api/events/suggestions` autocomplete (cities, venues, and event names) | Passed |
| `tests/bookings.test.ts` | Atomic booking & concurrent race-safety (`201`/`409`), ticket validation (`400`), past-event rejection (`400`), `totalPrice` snapshot, Admin `add-seats` (`200`/`403`/`400`/`404`), `GET /api/bookings/me`, owner-only cancel (`200`/`403`/`400`/`409`) | Passed |

### Code Coverage Summary

```text
-----------------------|---------|----------|---------|---------|-------------------
File                   | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-----------------------|---------|----------|---------|---------|-------------------
All files              |   92.83 |     67.1 |   96.72 |   93.52 |                   
 src                   |   95.45 |       50 |     100 |   95.45 |                   
  app.ts               |   95.45 |       50 |     100 |   95.45 | 38                
 src/config            |    92.3 |    44.44 |     100 |    92.3 |                   
  env.ts               |    90.9 |    44.44 |     100 |    90.9 | 9                 
  prisma.ts            |     100 |      100 |     100 |     100 |                   
 src/controllers       |   92.45 |    70.58 |     100 |   92.45 |                   
  authController.ts    |   91.66 |        0 |     100 |   91.66 | 40,45             
  bookingController.ts |   84.61 |        0 |     100 |   84.61 | 20,37,42,53       
  eventController.ts   |   96.42 |     92.3 |     100 |   96.42 | 74,138            
 src/middleware        |   76.08 |    58.82 |     100 |   75.55 |                   
  auth.ts              |   79.31 |       70 |     100 |   79.31 | 20-21,27-28,46-47 
  errorHandler.ts      |   70.58 |    42.85 |     100 |   68.75 | 32-38             
 src/routes            |     100 |      100 |     100 |     100 |                   
  authRoutes.ts        |     100 |      100 |     100 |     100 |                   
  bookingRoutes.ts     |     100 |      100 |     100 |     100 |                   
  eventRoutes.ts       |     100 |      100 |     100 |     100 |                   
 src/services          |   95.67 |    71.42 |    93.1 |   97.46 |                   
  authService.ts       |   96.66 |       75 |     100 |   96.66 | 107               
  bookingService.ts    |   97.36 |       80 |     100 |   97.36 | 133               
  eventService.ts      |   94.68 |    70.32 |   88.88 |   97.77 | 137,308           
 src/utils             |     100 |        0 |     100 |     100 |                   
  errors.ts            |     100 |        0 |     100 |     100 | 21-27             
-----------------------|---------|----------|---------|---------|-------------------
```

## Frontend Build & Live End-to-End Verification

- **TypeScript + Production Bundle (`tsc -b && vite build`):** Exited `0` (`1657` modules transformed).
- **Live Browser End-to-End Check (`http://localhost:5173`):**
  - Verified login redirect and sign-in as Demo User (`demo@eventbooking.local`) and Admin (`admin@eventbooking.local`) with zero console/page errors.
  - Verified 16 seeded shows across 10 Indian metro cities, disabled `Sold Out` state (`CONC-2027-05`), `FAST FILLING` state, category quick-chips, and live PostgreSQL `pg_trgm` City/Venue autocomplete comboboxes (`mu` -> `Mumbai`, `phoe` -> `Phoenix Arena, Pune` / `Phoenix Courtyard, Bengaluru`).
  - Verified booking 2 tickets (`CONC-2027-01`), live seat decrement, My Bookings status (`CONFIRMED`), and two-step booking cancellation restoring seats and updating status to `CANCELLED`.
  - Verified Admin Studio KPI cards and table actions (`+ Seats`, `Edit`, `Delete`).
