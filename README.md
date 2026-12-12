# Event Ticket Booking System

A full-stack event ticket booking system built test-first for the Incubyte TDD kata.

Users register, browse upcoming events, search and filter them, book tickets and cancel their bookings. Admins create, edit and delete events and add seats.

**Stack:** MongoDB · Express · React · Node.js, all in TypeScript.

| | |
|---|---|
| Backend | Node.js, Express 5, Mongoose 9, zod 4, JWT, bcrypt |
| Frontend | React 19, Vite, TanStack Query 5, React Router 7, react-hook-form, Tailwind CSS 4, shadcn/ui |
| Database | MongoDB 7, run as a single-node replica set so multi-document transactions work |
| Tests | Vitest, Supertest against a real MongoDB, Testing Library |

**Status:** 284 passing tests (200 backend, 84 frontend), 95.7% backend statement coverage. See the [test report](docs/test-report.md).

## Live demo

- **Web app:** https://incubyte-event-booking-kata.vercel.app (Vercel)
- **API:** https://event-api.140.238.245.54.sslip.io/api (Docker on a Linux VM, behind Caddy with HTTPS). Try `GET /api/health`.
- **Demo user:** `demo@example.com` / `DemoUser@2026`. You can also register your own account.

Admin access is not public. The admin account is created on the server with `seed:admin`.

## Contents

- [Live demo](#live-demo)
- [Screenshots](#screenshots)
- [Getting started](#getting-started)
- [Running the tests](#running-the-tests)
- [API reference](#api-reference)
- [Architecture and design decisions](#architecture-and-design-decisions)
- [Deployment](#deployment)
- [How TDD was followed](#how-tdd-was-followed)
- [My AI usage](#my-ai-usage)
- [Future work](#future-work)

## Screenshots

| Sign in | Upcoming events |
|---|---|
| ![Sign in](docs/screenshots/01-login.png) | ![Dashboard](docs/screenshots/02-dashboard.png) |

| Book tickets | My bookings |
|---|---|
| ![Book tickets](docs/screenshots/03-book-tickets.png) | ![My bookings](docs/screenshots/04-my-bookings.png) |

| Admin: manage events | Admin: form validation |
|---|---|
| ![Admin events](docs/screenshots/05-admin-events.png) | ![Create event validation](docs/screenshots/06-admin-create-validation.png) |

| Delete blocked by bookings | Mobile |
|---|---|
| ![Delete blocked](docs/screenshots/07-delete-blocked-by-bookings.png) | ![Mobile dashboard](docs/screenshots/08-mobile-dashboard.png) |

## Getting started

### Prerequisites

- Node.js 22 (the version CI and the Docker image use; 20.19 or newer also works)
- Docker, for MongoDB. To use your own MongoDB instead, it must run as a replica set because bookings use transactions.

### 1. Install and start MongoDB

```bash
npm run setup
```

This installs the root, backend and frontend dependencies. It then starts MongoDB 7 in Docker (`docker compose up -d --wait`) and initialises the `rs0` replica set.

### 2. Configure environment variables

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Then edit `backend/.env`:

| Variable | Purpose |
|---|---|
| `PORT` | API port (default `5000`) |
| `MONGO_URI` | Development database |
| `MONGO_URI_TEST` | Database used by the integration tests; it is wiped between tests |
| `JWT_SECRET` | Secret for signing tokens: **set a long random value** |
| `JWT_EXPIRES_IN` | Token lifetime, for example `1d` |
| `CORS_ORIGIN` | The frontend's origin (default `http://localhost:5173`) |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Used only by `npm run seed:admin` |

`frontend/.env` holds one value, `VITE_API_URL`, which defaults to `http://localhost:5000/api`.

### 3. Create the admin and some demo events

```bash
npm --prefix backend run seed:admin    # creates the admin from ADMIN_* in backend/.env
npm --prefix backend run seed:events   # adds 8 upcoming demo events
```

Both scripts can safely be run again: an existing admin or event code is skipped.

The demo events cover every category and the interesting states: a sold-out event, events with only a few seats left, and one that starts within a couple of hours.

### 4. Run the app

```bash
npm run dev
```

This runs the API on http://localhost:5000 and the web app on http://localhost:5173.

Sign in with the admin account from step 3, or register a normal user from the sign-up page.

### All scripts

| Where | Command | What it does |
|---|---|---|
| root | `npm run setup` | Install everything and start MongoDB |
| root | `npm run dev` | Run API and web app together |
| root | `npm test` | Run backend and frontend tests |
| root | `npm run typecheck` | Type-check both apps |
| root | `npm run db:up` / `db:down` | Start / stop MongoDB |
| backend | `npm run coverage` | Backend tests with coverage |
| backend | `npm run build` && `npm start` | Production build and start |
| backend | `npm run seed:admin` / `seed:events` | Seed the admin / demo events |
| frontend | `npm run coverage` | Frontend tests with coverage |
| frontend | `npm run build` | Production build into `frontend/dist` |

## Running the tests

```bash
npm test                          # everything (MongoDB must be running)
npm --prefix backend run coverage
npm --prefix frontend run coverage
```

The backend tests:

- run against a real MongoDB replica set, not mocks, so they also exercise transactions, unique indexes and atomic updates;
- control time with an injected `FixedClock`, so rules such as "an event that has started cannot be booked" are tested exactly at the boundary.

The frontend tests render real pages with Testing Library and stub only the HTTP layer.

GitHub Actions runs both suites on every push. The latest results and coverage are in [docs/test-report.md](docs/test-report.md).

## API reference

The base URL is `/api`. Every endpoint except register, login and health needs an `Authorization: Bearer <token>` header. Request and response bodies are JSON.

### Endpoints

| Method | Path | Who | Success | Description |
|---|---|---|---|---|
| `GET` | `/health` | anyone | 200 | Liveness check |
| `POST` | `/auth/register` | anyone | 201 | Create a user account; returns `{ user, token }` |
| `POST` | `/auth/login` | anyone | 200 | Returns `{ user, token }` |
| `GET` | `/events` | user | 200 | Upcoming events, soonest first |
| `GET` | `/events/search` | user | 200 | Filter upcoming events (see below) |
| `POST` | `/events` | admin | 201 | Create an event |
| `PUT` | `/events/:id` | admin | 200 | Update an event's details (not its seats) |
| `POST` | `/events/:id/add-seats` | admin | 200 | Add seats: `{ "seats": 50 }` |
| `DELETE` | `/events/:id` | admin | 204 | Delete an event that has no confirmed bookings |
| `POST` | `/events/:id/book` | user | 201 | Book tickets: `{ "tickets": 2 }` |
| `GET` | `/bookings/me` | user | 200 | The caller's bookings with their events, newest first |
| `POST` | `/bookings/:id/cancel` | owner | 200 | Cancel a booking and release its seats |

### Shapes

```jsonc
// User (inside { user, token })
{ "id": "…", "name": "Asha", "email": "asha@example.com", "role": "user" }   // role: "user" | "admin"

// Event
{
  "id": "…", "eventCode": "ROCK-NIGHT", "name": "Rock Night Live", "venue": "City Arena, Mumbai",
  "category": "concert",                 // concert | conference | sports | theatre
  "dateTime": "2027-01-20T14:30:00.000Z",
  "ticketPrice": 1499,                   // currency units, at most 2 decimals
  "seatsAvailable": 240
}

// Booking
{
  "id": "…", "eventId": "…", "tickets": 2, "totalPrice": 2998,
  "bookedAt": "…", "status": "confirmed", // or "cancelled" (then cancelledAt is set)
  "event": { /* Event, only in GET /bookings/me */ }
}
```

### Validation rules

**Register**

- `name` is required.
- `email` must be a valid email; it is stored lower-cased.
- `password` must be at least 8 characters.

**Create an event**

- `eventCode`: 3–20 letters, digits or hyphens. It is stored upper-cased and must be unique.
- `name` and `venue` are required.
- `category` must be one of the four categories.
- `dateTime` is an ISO 8601 date-time with an offset.
- `ticketPrice` is 0 or more, with at most 2 decimals.
- `seatsAvailable` is a whole number, 0 or more.

**Update an event**

- Takes any subset of the create fields except `seatsAvailable`.
- Sending `seatsAvailable` is rejected. Seats only change through bookings, cancellations and add-seats, so the count can never drift.

**Search**

All query parameters are optional:

- `name` and `venue` match case-insensitive substrings;
- `category` must match exactly;
- `from` and `to` bound the date, inclusive;
- `minPrice` and `maxPrice` bound the price, inclusive.

An inverted range is rejected. Past events are never returned.

**Book**

- `tickets` must be a JSON integer of 1 or more.
- The event must not have started, and must have enough seats.

**Cancel**

- Only the owner can cancel.
- The booking must still be confirmed, and the event must not have started.

### Errors

Every error has the same shape:

```json
{ "error": { "code": "INSUFFICIENT_SEATS", "message": "Only 3 seats available" } }
```

| Status | Codes |
|---|---|
| 400 | `VALIDATION_ERROR`, `INVALID_ID`, `INVALID_TICKET_COUNT`, `EVENT_SOLD_OUT`, `INSUFFICIENT_SEATS`, `EVENT_ALREADY_STARTED`, `BOOKING_ALREADY_CANCELLED` |
| 401 | `AUTH_REQUIRED`, `INVALID_TOKEN`, `INVALID_CREDENTIALS` |
| 403 | `ADMIN_ONLY`, `NOT_BOOKING_OWNER` |
| 404 | `EVENT_NOT_FOUND`, `BOOKING_NOT_FOUND` |
| 409 | `EMAIL_ALREADY_REGISTERED`, `DUPLICATE_EVENT_CODE`, `EVENT_HAS_BOOKINGS` |
| 500 | `INTERNAL_ERROR`: a generic message; details are logged, never returned |

The frontend shows the `message` to the user and uses the `code` where it needs to react differently.

## Architecture and design decisions

```
backend/src
├── app.ts                 composition root: wires repositories → services → controllers
├── config/                env loading and validation
├── shared/                clock, money, transactions, AppError classes, HTTP middleware
└── modules/
    ├── auth/              register, login, JWT, admin seeding
    ├── events/            CRUD, search, add-seats, demo seeding
    └── bookings/          booking domain rules, book, cancel, my bookings
frontend/src
├── components/            shadcn/ui primitives + app-level layout, form and feedback components
├── features/              auth, events, bookings, admin: each with its pages, API calls and tests
└── lib/                   HTTP client, formatting, query client
```

Each backend module is layered as follows:

- **Routes** apply authentication and zod validation.
- **Controllers** translate HTTP into service calls and map results to responses.
- **Services** hold the use cases.
- **Repository interfaces** hide Mongoose behind ports.

Business rules such as "can this booking be placed?" are pure functions in `booking.domain.ts`, which keeps them fast to unit-test.

The brief left these decisions open, so they are my own choices:

- **MERN in TypeScript.** One language across both apps, and types shared in spirit between the API responses and the frontend `types/api.ts`.
- **Repository layer and dependency injection.** Services depend on interfaces, not on Mongoose. Services are unit-tested with in-memory fakes; repositories are tested against the real database. The clock is injected too, so time-dependent rules are deterministic in tests.
- **Concurrency-safe seat counts.** Booking decrements seats with one conditional, atomic update (`seatsAvailable >= tickets` and the event not yet started), inside a MongoDB transaction that also writes the booking.
  - Two people racing for the last seat can never both succeed.
  - Seats can never go negative.
  - Cancellation, add-seats and delete use the same approach.
  - This is why MongoDB runs as a replica set.
- **Money as integer cents.** Prices are stored as whole cents, and a booking snapshots its total at booking time. Changing an event's price later does not alter past bookings, and there is no floating-point drift. The API exposes normal decimal amounts.
- **INR currency.** The brief names no currency. The UI formats prices as Indian rupees (`en-IN`).
- **Fixed category list.** Categories are `concert`, `conference`, `sports` and `theatre`, validated on both sides, so the UI can offer a filter and consistent styling.
- **Admins are seeded, not self-registered.** Registration always creates a `user`. The first admin comes from `npm run seed:admin`, so no public endpoint can grant admin rights.
- **One error format** with stable machine-readable codes. Unknown errors become a generic 500 so internals never leak.
- **Deletion is blocked while confirmed bookings exist** (409 `EVENT_HAS_BOOKINGS`). Silently cancelling customers' tickets would be surprising. Cancelled bookings do not block deletion.
- **Frontend:**
  - TanStack Query handles server state; react-hook-form with zod handles forms, mirroring the backend rules.
  - Route guards cover guests, users and admins.
  - A 401 logs the user out.
  - The UI uses shadcn/ui components on Tailwind CSS.

## Deployment

The live demo runs in two parts:

- **API:** a Docker container on a Linux VM, with MongoDB beside it. Caddy terminates HTTPS in front of it.
- **Web app:** a static build on Vercel.

### API

The API ships as a Docker image (`backend/Dockerfile`). `deploy/docker-compose.yml` runs it on a single server together with a private MongoDB replica set.

```bash
cd deploy
cp .env.example .env        # set JWT_SECRET, ADMIN_PASSWORD, CORS_ORIGIN
docker compose up -d --build
docker compose exec api npx tsx scripts/seed-admin.ts
docker compose exec api npx tsx scripts/seed-events.ts   # optional demo data
```

- MongoDB is not published on the host.
- The API listens on `127.0.0.1:${API_PORT}` (default 5100), so put a reverse proxy with HTTPS in front of it. For example, Caddy: `api.example.com { reverse_proxy 127.0.0.1:5100 }`.
- Set `CORS_ORIGIN` to the web app's URL. The API only accepts browser requests from that origin.

### Web app

The frontend deploys to Vercel with the project root set to `frontend/`:

- **Build:** `npm run build`; the output is in `dist`.
- **Environment variable:** set `VITE_API_URL` to the public API URL, for example `https://api.example.com/api`. Vite bakes this value in at build time, so redeploy after changing it.
- **Routing:** `frontend/vercel.json` rewrites every path to `index.html`, so direct links such as `/bookings` work.

## How TDD was followed

The commit history shows the red → green → refactor cycle:

- `test(...)` commits add failing tests;
- `feat(...)` commits make them pass;
- `refactor(...)` commits tidy up with the tests green.

Run `git log --oneline` to follow it from the walking skeleton through auth, events, bookings and admin to the frontend.

## My AI usage

**Tool:** Claude Code (Anthropic's CLI agent), running Claude Opus 5.5, used for the whole project. Every commit it helped write carries a `Co-Authored-By: Claude` trailer. The raw, unedited chat history is in [`prompts/`](prompts/README.md).

**How I used it:**

- **Planning.** I chose the stack (TypeScript MERN) and the scope. I worked with the AI on the architecture, the API contract and the design decisions above before writing code.
- **Test-first implementation.** For each feature, the AI proposed the failing tests first. I reviewed them, then it wrote the minimum code to pass them and refactored. Each step was committed separately so the TDD cycle stays visible.
- **Debugging.** The AI helped diagnose test timeouts, tooling conflicts (Vite, TypeScript 7, shadcn CLI) and layout bugs. It checked fixes by running the test suites and by driving the app in a real browser.
- **UI.** I asked for a more professional design. The AI moved the UI to shadcn/ui, and I reviewed it through screenshots.
- **Documentation.** The AI drafted this README and the test report from the actual code and test output; I reviewed them.

**My reflection:**

- The AI made it practical to keep strict TDD discipline, and to cover edge cases I might otherwise have skipped: concurrency, time boundaries, ownership checks.
- I still had to steer it: choose the scope, reject over-engineering, and check that the tests described the behaviour I actually wanted.
- Every change was run against the real test suites before it was committed.

## Future work

- **Payments.** Add a `pending_payment` booking state that holds the seats for a few minutes. Confirm the booking only when a payment provider (for example Razorpay or Stripe) reports success through a verified webhook. Release the seats automatically if the hold expires. The integer-cents money model and the transactional seat updates already support this.
- Pagination for the events and bookings lists.
- Refresh tokens and an httpOnly-cookie session instead of a token in localStorage.
- Email confirmations for bookings and cancellations.
- A waitlist for sold-out events.
- End-to-end browser tests (Playwright) in CI.
