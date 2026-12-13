# Event Ticket Booking System

A full-stack event ticket booking app built as the Incubyte Software Craftsperson Apprenticeship TDD kata.

- **Backend:** Node.js, TypeScript, Express, SQLite (`better-sqlite3`), JWT authentication, Jest and Supertest
- **Frontend:** React, TypeScript, Tailwind CSS, Vite

> **Please read "Project status and known limitations" below.** Not every endpoint in the brief is finished, and the frontend was written differently from the backend. I have tried to be exact about both.

## Project status and known limitations

### Implemented (backend, built test-first)

| Area | Endpoint | Notes |
|---|---|---|
| Auth | `POST /api/auth/register` | Validates name, email and password; password stored as a bcrypt hash; duplicate email returns 409 |
| Auth | `POST /api/auth/login` | Returns a JWT; unknown email and wrong password give the same 401 message |
| Events | `POST /api/events` | Admin only; validated; unique event code (409 on duplicate) |
| Events | `GET /api/events` | Logged-in users; upcoming events only, sorted by date |
| Bookings | `POST /api/events/:id/book` | Reuses `validateTicketCount`; seat update and booking insert run in one transaction; past events rejected; total price stored at booking time |
| Bookings | `GET /api/bookings/me` | Only the logged-in user's bookings |
| Bookings | `POST /api/bookings/:id/cancel` | Owner only (403 otherwise); not after the event starts; cannot cancel twice; seats are returned |

### Not implemented

These endpoints from the brief were **not built** because I ran out of time:

- `GET /api/events/search` (the frontend filters the already-loaded list in the browser instead, which is not a server-side search)
- `PUT /api/events/:id` (update event)
- `DELETE /api/events/:id` (delete event)
- `POST /api/events/:id/add-seats`

Because of that, the admin screen can only **create** events. It has no edit, delete or add-seats controls.

### Known gaps in what is built

- Event `price` and `seats_available` of `0` are rejected by the validator (`<= 0`). A free event or an event created with zero seats is therefore not possible. I noticed this late and did not change it.
- The event `code` is not trimmed before saving, so `"EVT001"` and `" EVT001 "` count as different codes.
- Login does not hide response-time differences between an unknown email and a wrong password.
- The `changes === 0` guard inside the booking transaction is defensive code that no test reaches.
- Admins cannot be created through the API. See "Creating an admin" below.
- `JWT_SECRET` falls back to a development default when the environment variable is not set. Always set it for real use.

### How the frontend differs from the backend

The frontend was **not built with TDD and has no automated tests.** It was generated with an AI assistant near the deadline (details in "My AI Usage") and I only checked it by running it. The backend follows the red-green-refactor process; the frontend does not.

### About the commit history

Most backend features were committed as separate red, green and refactor steps. Some later features (events, booking, cancellation) were grouped into one red commit and one green commit per feature to save time, and a few red-then-green steps were committed together. I have not rewritten the history to make it look tidier.

## Running the project locally

Requirements: Node.js 20 or newer.

### Backend

```bash
npm install
npm run dev          # starts the API on http://localhost:3000
```

If `npm run dev` does not exist, add this to the `scripts` section of `package.json`:

```json
"dev": "tsx src/server.ts"
```

Environment variable (optional but recommended):

```bash
# macOS / Linux
export JWT_SECRET="a-long-random-string"
# Windows PowerShell
$env:JWT_SECRET="a-long-random-string"
```

The running app stores its data in a real SQLite **file**, `event-booking.db`, created in the project root on first start. The automated tests use in-memory databases (`:memory:`) so that each test starts from a clean state. The app itself is not in-memory.

### Frontend

```bash
cd frontend
npm install
npm run dev          # opens http://localhost:5173
```

The Vite dev server proxies `/api` requests to `http://localhost:3000`, so start the backend first.

### Creating an admin

Registration always creates a normal user. To make an admin, register the user first, then run:

```bash
npx tsx src/makeAdmin.ts user@example.com
```

Log out and log in again afterwards, because the role is stored inside the token when it is issued.

## Tests

```bash
npm test
```

Last full run: **82 tests in 6 suites, all passing.**

> event-booking@1.0.0 test
> node --experimental-vm-modules ./node_modules/jest/bin/jest.js

(node:22180) ExperimentalWarning: VM Modules is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
 PASS  src/validateTicketCount.test.ts
(node:5792) ExperimentalWarning: VM Modules is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
(node:10304) ExperimentalWarning: VM Modules is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
(node:1068) ExperimentalWarning: VM Modules is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
(node:22176) ExperimentalWarning: VM Modules is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
(node:15636) ExperimentalWarning: VM Modules is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
 PASS  src/bookingsView.test.ts
 PASS  src/bookingCancellation.test.ts
 PASS  src/booking.test.ts
 PASS  src/auth.test.ts
 PASS  src/events.test.ts

Test Suites: 6 passed, 6 total
Tests:       82 passed, 82 total
Snapshots:   0 total
Time:        4.615 s
Ran all test suites.

What the tests cover: ticket-count validation, registration and login rules, access control (401 vs 403), event creation and listing, booking rules, booking listing and cancellation. They use Supertest against the real Express app with a fresh in-memory SQLite database per test.

Not covered: the frontend, and the endpoints listed under "Not implemented".

## Design decisions

- **403 vs 404 for another user's booking:** cancelling someone else's booking returns 403. It reveals that the booking exists, but it tells the client clearly why the request failed.
- **Single message for failed login:** unknown email and wrong password both return `wrong credentials`, so an attacker cannot learn which emails have accounts.
- **Insert and catch for uniqueness:** duplicates are detected by catching the database's `UNIQUE` constraint error instead of selecting first, so the constraint is the single source of truth.
- **Throwing validator:** `validateTicketCount` throws an error with a clear message, and the booking route turns that into a 400. The first kata function was written before the HTTP layer existed.
- **Transactional booking:** the seat decrement and the booking row are written in one SQLite transaction, with a guarded update (`seats_available >= ?`).

## My AI Usage

**Tools used:** Claude (Anthropic) in a chat interface. I used no other AI tool. My complete chat history with Claude is in the `prompts/` folder, exactly as exported, unedited.

**How I used it:**

- **Mentor for the backend.** I asked Claude to act as a mentor and not as a code generator. For each feature it explained one concept, I wrote the failing test, Claude reviewed it and pointed out weaknesses (for example misleading test names, bare `toThrow()` assertions, missing boundary cases, and tests that could pass for the wrong reason), then I wrote the minimal code, and we refactored. I wrote the test files and the route and validator code myself.
- **AI-generated boilerplate, flagged in my commits:** TypeScript and Jest setup commands, the Express app/server split and install commands, the SQLite schema (`db.ts`), the JWT helper (`token.ts`), the authenticate and requireAdmin middleware, the `registerAndLogin` test helper, and the admin promotion script (`src/makeAdmin.ts`).
- **Found online:** the email regular expression in `validators.ts` came from a web search, not from my own writing. I can explain how it works but did not write it. Claude also asked me to explain parts of it.
- **Frontend generated by AI.** Because of the deadline, I asked Claude to write the whole React and Tailwind frontend. I did not write it myself, and it has no tests. I ran it against my backend and checked the main flows by hand.
- **Commit co-authorship:** commits where Claude helped carry the `Co-authored-by` trailer.

## Project structure

```
src/                 backend source and tests
  app.ts             Express app (routes)
  server.ts          starts the server
  db.ts              SQLite connection and schema
  token.ts           JWT sign and verify
  validators.ts      input validation
  middleware/auth.ts authenticate and requireAdmin
  *.test.ts          Jest and Supertest tests
frontend/            React + Tailwind single-page app
prompts/             exported AI chat history
```
