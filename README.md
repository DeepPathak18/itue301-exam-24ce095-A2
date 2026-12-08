# MediSlot

MediSlot is a full-stack appointment booking app for patients and clinic staff. Patients can find doctors and book visits; doctor accounts can manage availability and advance appointment statuses. The API includes a short-lived doctors cache and an asynchronous in-process booking reminder.

## Tech stack

- **Frontend:** React 19, Vite 8, React Router, Axios, Lucide
- **Backend:** Node.js, Express 5, Mongoose, MongoDB, JWT, bcrypt, node-cache
- **Database tools:** MongoDB Community Server and MongoDB Compass

## Project structure

```text
.
├── backend/
│   ├── config/          # MongoDB connection
│   ├── controllers/     # Request handlers
│   ├── events/          # In-process appointment events
│   ├── listeners/       # Reminder listener
│   ├── middleware/      # Auth, authorization, validation, async wrapping, errors
│   ├── models/          # Mongoose schemas
│   ├── routes/          # REST API routes
│   ├── utils/           # Cache and business constants
│   ├── .env.example
│   ├── seed.js
│   └── server.js
└── frontend/
    ├── src/
    │   ├── api/         # Axios client
    │   ├── components/  # Shared UI
    │   ├── context/     # Authentication context
    │   └── pages/       # Login, booking, appointments, doctor panel
    ├── .env.example
    └── index.html
```

## Prerequisites

- Node.js and npm. **Node.js 18+ is the requested baseline, but Node 18 alone is not sufficient for this repository's current dependency versions.** Vite 8 requires Node.js `^20.19.0` or `>=22.12.0`; use Node.js 20.19+ or 22.12+ to run the full project.
- MongoDB Community Server, running locally or reachable through a MongoDB URI.
- MongoDB Compass (optional, for browsing and editing local development data).
- Git.

## Setup

### 1. Clone the repository

```sh
git clone https://github.com/DeepPathak18/itue301-exam-24ce095-A2.git
cd itue301-exam-24ce095-A2
```

### 2. Configure and start the backend

Start MongoDB Community Server first. Then:

```sh
cd backend
npm install
```

Copy the example environment file:

```sh
# Windows PowerShell
Copy-Item .env.example .env

# macOS/Linux
cp .env.example .env
```

Set `MONGO_URI`, `JWT_SECRET`, `PORT`, and `CLIENT_URL` in `backend/.env` as needed. The example uses a local `medislot` database and port `5000`.

Seed the demo doctors and accounts, then start the API:

```sh
node seed.js
npm start
```

The seed script replaces the doctors collection with demo doctors and creates or updates the demo users. Do not run it against data you need to preserve.

The API health check is available at [http://localhost:5000/api/v1/health](http://localhost:5000/api/v1/health).

### 3. Configure and start the frontend

In a second terminal:

```sh
cd frontend
npm install
```

Copy the frontend environment file:

```sh
# Windows PowerShell
Copy-Item .env.example .env

# macOS/Linux
cp .env.example .env
```

Set `VITE_API_URL=http://localhost:5000/api/v1` in `frontend/.env`, then run:

```sh
npm run dev
```

Open the Vite URL printed in the terminal (normally [http://localhost:5173](http://localhost:5173)).

## MongoDB Compass

1. Start MongoDB Community Server and open MongoDB Compass.
2. Connect using the URI in `backend/.env`, for example `mongodb://127.0.0.1:27017/medislot`.
3. After running `node seed.js`, open the `medislot` database and inspect the `users`, `doctors`, and `appointments` collections.
4. To grant a local account doctor access, open its document in `users` and change `role` to the exact string `"doctor"`. Save the document, then log out and back in so the new JWT contains the updated role. The seeded doctor account already has this role.

Only use direct role edits in a local development database.

## Demo credentials

All demo accounts use the password `Pass@123`.

| Role | Email |
|---|---|
| Patient | `patient@medislot.com` |
| Doctor | `doctor@medislot.com` |
| Admin | `admin@medislot.com` |

These are development credentials; do not use them in a deployed environment.

## API

All routes are prefixed with `/api/v1`. Protected routes require `Authorization: Bearer <token>`.

| Method | Path | Access | Status codes |
|---|---|---|---|
| `GET` | `/health` | Public | `200` |
| `POST` | `/auth/register` | Public; new accounts are patients | `201`, `400`, `409`, `500` |
| `POST` | `/auth/login` | Public | `200`, `401`, `500` |
| `GET` | `/doctors` | Public | `200`, `500` |
| `PATCH` | `/doctors/:id` | Doctor or admin | `200`, `400`, `401`, `403`, `404`, `500` |
| `POST` | `/appointments` | Patient | `201`, `400`, `401`, `403`, `409`, `500` |
| `GET` | `/appointments/my` | Patient | `200`, `401`, `403`, `500` |
| `PATCH` | `/appointments/:id/cancel` | Authenticated appointment owner | `200`, `400`, `401`, `403`, `404`, `500` |
| `PATCH` | `/appointments/:id/status` | Doctor | `200`, `400`, `401`, `403`, `404`, `500` |

`GET /doctors` returns the `X-Cache` response header (`MISS` or `HIT`). The cache expires after 60 seconds; toggling doctor availability invalidates it. The Doctor Panel's queue UI calls `GET /appointments/doctor-queue?date=YYYY-MM-DD`, but that bonus endpoint is not currently implemented by the backend, so the UI displays its “Status updates coming here” placeholder.

## Middleware and request flow

Requests pass through CORS configuration (including exposure of `X-Cache`), JSON body parsing, and request logging before reaching a route. Protected handlers then apply JWT authentication, role authorization where required, and request validation before the controller runs. Controllers are wrapped for async error forwarding; unmatched requests reach the not-found middleware, and the final error handler maps known validation, duplicate-key, cast, and token errors to HTTP responses.

## Business rules

- Registration always creates a `patient` account. Passwords are hashed with bcrypt; login returns a one-hour JWT containing the user's ID and role.
- A booking requires a valid doctor, a real date that is not in the past, one of the configured half-hour slots from `09:00` through `12:30`, and a supported visit type (`in-person` or `video`).
- Unavailable doctors cannot be booked. A doctor/date/time slot already used by a non-cancelled appointment returns `409 Conflict`.
- The server calculates the appointment fee from the doctor's consultation fee. Video visits receive a 20% discount; a fee supplied by a client is not used.
- Patients can view their own appointments and cancel only their own appointments while the status is `booked`. A cancelled slot can be booked again.
- Doctor status changes must move forward exactly one step: `booked` → `checked-in` → `in-consultation` → `completed`. `completed` and `cancelled` appointments cannot advance.
- Successful bookings emit an in-process event that logs a simulated reminder about two seconds later; it does not send an actual SMS.
- Doctor availability is shared through the API response cache, which is invalidated on a successful availability toggle.

## Richardson Maturity Model

**Level 2:** MediSlot uses resource-based URIs with appropriate HTTP methods and status codes.
**Not Level 3:** Responses do not provide hypermedia links or HATEOAS controls.

## Scaling analysis

- With three instances behind a load balancer, `node-cache` is per-process: a PATCH handled by A invalidates only A, while B and C may serve stale availability. Use Redis as a shared cache with centralized invalidation.
- The in-process `EventEmitter` cannot share work across instances and loses pending events if its process crashes. Move reminders to a queue such as BullMQ on Redis or RabbitMQ, with retry and failure handling.
- The `findOne`-then-create slot check is racy: two instances can both find no conflict and insert. Enforce slot uniqueness in the database with a unique active-slot key (excluding cancelled bookings), or atomically claim a slot-lock document through an upsert/transaction.
- Keep instances stateless: do not rely on in-memory state for correctness, so any instance can handle any request.

## Performance evidence

Fill in these values from the production build output. Record the main entry bundle in the table; note the separate DoctorPanel chunk alongside the lazy-loaded build.

| Build | Main JS bundle (KB) | gzip (KB) |
|---|---:|---:|
| Before lazy loading (static import) | ___ | ___ |
| After lazy loading | ___ | ___ |

For the cache measurements, record three `MISS` and three immediate `HIT` response times from Postman.

| Sample | Cache result (`X-Cache`) | Response time (ms) |
|---|---|---:|
| MISS 1 | MISS | ___ |
| MISS 2 | MISS | ___ |
| MISS 3 | MISS | ___ |
| HIT 1 | HIT | ___ |
| HIT 2 | HIT | ___ |
| HIT 3 | HIT | ___ |
| Average MISS | — | ___ |
| Average HIT | — | ___ |

**Interpretation:** The average cache HIT took ___ ms versus ___ ms for a MISS, showing that ___.
