# NearAid

A community emergency-response platform that connects a person in distress with nearby, admin-approved responders, and tracks the response from the first report to resolution, not just the moment the alert is sent.

This README is written to be **studied**, not just skimmed. It explains what each part of the system does and why it was built that way, so any piece of the project can be explained confidently in a code review or an interview.

> **NearAid is a learning project and a community prototype. It is not a replacement for emergency services. In a life-threatening situation, call 112 first.**

---

## Table of contents

1. [The problem this solves](#1-the-problem-this-solves)
2. [Tech stack](#2-tech-stack)
3. [How the system works](#3-how-the-system-works)
4. [Backend architecture](#4-backend-architecture)
5. [Backend folder structure](#5-backend-folder-structure)
6. [Data models](#6-data-models)
7. [Authentication](#7-authentication)
8. [Authorization and access control](#8-authorization-and-access-control)
9. [The emergency state machine](#9-the-emergency-state-machine)
10. [Responder applications and admin review](#10-responder-applications-and-admin-review)
11. [Frontend architecture](#11-frontend-architecture) 
12. [Frontend folder structure](#12-frontend-folder-structure)
13. [How the frontend and backend talk](#13-how-the-frontend-and-backend-talk)
14. [API overview](#14-api-overview)
15. [Setup instructions](#15-setup-instructions)
16. [Security](#16-security)
17. [Key engineering decisions](#17-key-engineering-decisions)
18. [Known limitations](#18-known-limitations)
19. [Roadmap](#19-roadmap)
20. [Contributing workflow](#20-contributing-workflow)

---

## 1. The problem this solves

Most "SOS button" apps stop at sending an alert. The hard, valuable problem is what happens **after** that:

- Finding a nearby responder who has been vetted, instead of broadcasting to everyone
- Making sure only **one** responder commits to a request, not five people converging confused
- Letting the person in distress **see** that help is coming, instead of hoping an alert reached someone
- Tracking the whole thing through to resolution, so there is a record of what happened

One-sentence definition: *a community emergency-response platform that connects a person in distress with appropriate nearby verified responders and tracks the response from SOS to resolution.*

---

## 2. Tech stack

| Layer | Technology | Why |
|---|---|---|
| Frontend | React with Vite | Fast dev server, no framework overhead |
| Routing | React Router | Standard client-side routing for a single-page app |
| HTTP client | Axios | Cookie support (`withCredentials`) and interceptors for silent token refresh |
| Backend | Node.js and Express | Minimal and explicit, matches the MERN stack |
| Database | MongoDB with Mongoose | Document model fits nested location objects; geospatial queries (`2dsphere`) are built in |
| Auth | JWT access and refresh tokens in httpOnly cookies | Stateless access checks, tokens unreachable from page scripts |
| Validation | express-validator | Declarative input rules with consistent error output |

---

## 3. How the system works

### One account, two modes

Every normal account has `role: "user"`. A user can:

1. **Ask for help** at any time by reporting an emergency.
2. **Apply to become a responder** with a short note about their background. The application is `pending` until an admin approves or rejects it.
3. Once **approved**, use "helper mode": see open requests near their location and accept one.

There is no separate "requester account" and "responder account". The same person can report an emergency in the morning and respond to someone else's in the afternoon. Admins (`role: "admin"`) are created manually in the database and can never be created through the registration form.

### A real scenario

Priya sees someone collapse near a market. She is already logged in, taps **Report an emergency**, picks "medical", and shares her location. The request is created with status `open`.

Rohan, an approved responder two streets away, has the **Nearby requests** screen open. It refreshes every few seconds, and Priya's request appears, nearest first. He taps **Accept**. At the same moment, Aisha (also approved, also nearby) taps Accept. Exactly one of them wins. Rohan gets the request, and Aisha's app shows "someone else just accepted this".

Priya's tracking page flips to **Accepted** and shows Rohan's name and phone number. Rohan taps **I'm on my way** (status `responding`), and when it is handled he taps **Mark resolved**. Everyone involved keeps a record in their history. An admin can see the whole incident from the admin console.

### Request lifecycle

```
              open
        accept /    \ cancel (requester only, only while open)
              /      \
        accepted      cancelled   (terminal)
            |
   "I'm on my way"
            |
        responding
            |
     mark resolved         (also allowed directly from accepted)
            |
        resolved           (terminal)
```

---

## 4. Backend architecture

Every feature (auth, emergency, responder, admin) follows the same request path:

```
Client
  |
Route         maps a URL and HTTP verb to a controller function
  |
Middleware    authentication (verifyJWT), role checks, approved-responder check, input validation
  |
Controller    reads req, calls the service, shapes res. Contains no business rules
  |
Service       ALL business rules: state transitions, ownership checks, access control
  |
Repository    the ONLY layer that runs Mongoose queries. A generic CrudRepository base class
  |           (create, findById, updateById, deleteById, count) is extended per model
Model         Mongoose schema definition only
  |
MongoDB
```

### Why this separation matters

- **Controllers never touch Mongoose.** Swapping the database later would only affect the repository layer.
- **Services never touch `req` or `res`.** Every service method takes plain objects in and returns plain objects out, so the same `AuthService.login()` could be called from a script or a test with no HTTP server running.
- **One error-handling pattern everywhere.** A custom `ApiError` carries an HTTP status code with it. Any layer can `throw new ApiError(404, "User not found")`, and one global error middleware turns it into a consistent JSON response. `express-async-handler` forwards thrown errors from async controllers, so there is no repeated `try/catch`.

---

## 5. Backend folder structure

```
Backend/
├── scripts/
│   └── seed_users.js      development only: wipes data and creates test accounts
└── src/
    ├── config/            env.js (the only file that reads process.env), db.js
    ├── models/            User, Emergency
    ├── repositories/      CrudRepository, plus UserRepository and EmergencyRepository extending it
    ├── services/          AuthService, EmergencyService, ResponderService, AdminService
    ├── controllers/       thin HTTP handlers, one per service
    ├── middlewares/       verifyJWT, authorizeRoles, requireApprovedResponder, validate,
    │                      error handler, not-found handler
    ├── validators/        express-validator schemas for auth, emergency, responder routes
    ├── routes/            one file per module, aggregated in routes/index.js under /api/v1
    ├── utils/             ApiError, ApiResponse (the standard response shape)
    ├── app.js             Express setup: middleware, one mount point for routes, error handler
    └── server.js          connects to the database, then starts listening
```

**Why `config/env.js` is special:** it is the single place environment variables are read. If a required variable is missing, the app fails immediately at startup with a clear message instead of failing mysteriously later.

**Why `routes/index.js` aggregates the routes:** `app.js` imports exactly one router. Adding a new module means adding one line to `routes/index.js`; `app.js` never changes.

---

## 6. Data models

### User

| Field | Type | Notes |
|---|---|---|
| `name`, `email`, `phone` | string | `email` is unique and lowercased |
| `password` | string | bcrypt hash, `select: false` so queries never return it |
| `role` | `"user"` or `"admin"` | defaults to `"user"`; never accepted from the registration form |
| `responderStatus` | `"none"`, `"pending"`, `"approved"`, `"rejected"` | defaults to `"none"`; only an admin can approve or reject |
| `responderNote` | string (max 300) | the background text submitted with an application |
| `isActive` | boolean | `false` means an admin deactivated the account; login is refused |
| `refreshToken` | string | the current valid refresh token, `select: false` |
| `location` | GeoJSON Point | reserved for responder location updates (not yet used) |

### Emergency

| Field | Type | Notes |
|---|---|---|
| `requester` | ObjectId (User) | who reported it |
| `responder` | ObjectId (User) or null | set when accepted |
| `type` | `medical`, `accident`, `harassment`, `lost_person`, `other` | |
| `severity` | `low`, `medium`, `high`, `critical` | defaults to `medium` |
| `description` | string (max 500) | optional |
| `location` | GeoJSON Point | `[longitude, latitude]`, indexed with `2dsphere` |
| `status` | `open`, `accepted`, `responding`, `resolved`, `cancelled` | see the state machine |
| `acceptedAt`, `respondingAt`, `resolvedAt` | date or null | timestamps for the timeline |

---

## 7. Authentication

| Token | Lifetime | Stored |
|---|---|---|
| Access token | 15 minutes | httpOnly cookie, and also returned in the login response body for non-browser clients |
| Refresh token | 7 days | httpOnly cookie, and the current valid one is stored on the User document |

### The flow

1. **Register** creates a user. The password is hashed by a Mongoose `pre("save")` hook (bcrypt), so no controller or service ever hashes manually. Any `role` sent by the client is ignored.
2. **Login** checks the password, refuses deactivated accounts (`403`), issues both tokens, stores the refresh token, and sets both as cookies.
3. **Every protected request:** `verifyJWT` reads the access token (from the `Authorization: Bearer` header or the cookie), verifies the signature, then loads the user **from the database** rather than trusting the token payload. This means a deleted user's token stops working immediately.
4. **When the access token expires:** the frontend catches the `401`, calls `POST /auth/refresh-token` once, and retries the original request. The user does not notice.
5. **Refresh token rotation:** each refresh issues a brand new refresh token and invalidates the old one. The presented token is compared with the stored one, so a stale or reused token is rejected.

### Why passwords are `select: false`

The password and refresh-token fields are excluded from every query by default. Only the login path asks for the password explicitly, so no other code can accidentally leak a hash in a response.

---

## 8. Authorization and access control

Authentication answers "who are you?". Authorization answers "what may you do?". NearAid checks this in three places.

**Route level (middleware):**
- `authorizeRoles("user")` for actions only normal users perform, such as reporting an emergency (admins cannot create emergencies)
- `requireApprovedResponder` for finding nearby requests and accepting them
- `authorizeRoles("admin")` for the entire admin module

**Service level (business rules):**
- A user cannot accept their own request
- Only the assigned responder can mark a request `responding` or `resolved`
- Only the requester can cancel, and only while the request is `open`
- An admin cannot deactivate their own account

**Read access to a single request.** `GET /emergency/:id` is **not** open to every logged-in user, because it returns phone numbers and a precise location:

| Viewer | Can view? |
|---|---|
| The requester | Always |
| The assigned responder | Always |
| An admin | Always |
| An approved responder | Only while the request is still `open` |
| Anyone else | No (`403`) |

Also, the nearby list excludes the viewer's own requests, because one account can be both a requester and a responder.

---

## 9. The emergency state machine

Transitions are enforced in the service layer. You cannot skip steps (for example, resolving a request that is still `open`), and every transition stamps its timestamp.

### The most important piece of logic in the backend: atomic accept

If two responders accept the same request within milliseconds of each other, only one may win. A "read the status, then update it" approach has a gap between the check and the write where both could succeed. NearAid puts the status check **inside the database filter**, so check and update are one atomic operation:

```js
async updateStatusIfCurrentlyIs(id, expectedCurrentStatus, updateData) {
  return this.model.findOneAndUpdate(
    { _id: id, status: expectedCurrentStatus },   // status is part of the FILTER
    { $set: updateData },
    { new: true }
  );
}
```

The service calls it with `"open"`. The first request matches and flips the status. The second runs the same filter, finds nothing that matches (the status is no longer `open`), and receives `null`. The service answers `409 Conflict`. This was verified by sending two accept requests back to back and confirming one `200` and one `409`.

### Ownership checks

IDs are compared as strings (`String(a) === String(b)`) because two Mongoose ObjectIds never compare equal with `===`.

---

## 10. Responder applications and admin review

1. A user submits `POST /responder/apply` with a note of 10 to 300 characters. Their status becomes `pending`.
2. A pending user cannot apply again (`409`). A rejected user can apply again.
3. An admin lists pending applications (`GET /admin/users?responderStatus=pending`), reads the note, and approves or rejects (`PATCH /admin/users/:id/responder`).
4. Once approved, the user can see nearby requests and accept them. Nothing else about their account changes.

**Honest note on this feature:** review is currently **admin-attested**. There is no ID upload, phone verification, or background check. The admin decides using the note and any context from outside the app, then records that decision. The app stores the decision and gates access on it; it does not help make it. This is a deliberate scope boundary for a learning project.

The admin module also provides platform statistics (five independent counts run concurrently with `Promise.all`), a view of every emergency on the platform, and account activation or deactivation. Deactivation is checked at login (see [Known limitations](#18-known-limitations)).

---

## 11. Frontend architecture

The frontend follows the same discipline as the backend: write each repeatable thing once and reuse it.

```
AuthProvider  (session state, wraps the whole app)
  └── Router
        ├── Public pages: home, login, register
        └── ProtectedRoute (checks session, then role or approved-responder status)
              ├── Dashboard with two modes: "I need help" and "I want to help"
              ├── Report emergency, request tracker, request history
              ├── Nearby requests, response history   (approved responders only)
              └── Admin console                        (admins only)
```

### The key frontend decision: one tracker page for every viewer

The request page (`/emergency/:id`) is the same page for the requester, the assigned responder, and an approved responder who is looking at an open request. It does not branch into separate pages per role. It works out the viewer's **relationship to that specific request** and renders the matching actions:

- Requester, request `open` → **Cancel**
- Approved responder, request `open`, not their own → **Accept**
- Assigned responder, request `accepted` → **I'm on my way**
- Assigned responder, request `accepted` or `responding` → **Mark resolved**

This mirrors how the backend decides access: one endpoint, permissions based on relationship, not on a fixed account type.

---

## 12. Frontend folder structure

```
Frontend/src/
├── api/          one module per backend area, plus one configured Axios instance.
│                 Components never call Axios directly
├── components/
│   ├── layout/   public navbar, footer, and the logged-in app shell (sidebar, top bar)
│   └── ui/       reusable building blocks: buttons, inputs, badges, cards, dialogs, skeletons
├── context/      AuthContext (session, login, register, logout) and toast notifications
├── pages/        home, auth, dashboard, requester, responder, admin
├── routes/       route table and ProtectedRoute
├── utils/        small shared helpers, such as the status-to-badge mapping
└── styles/       design tokens: every color and font defined once
```

**Why design tokens matter:** colors and fonts live in one place. Changing the brand teal is a one-line edit that updates the whole app.

---

## 13. How the frontend and backend talk

- One Axios instance sets `withCredentials: true`, so the httpOnly cookies are sent automatically.
- A response interceptor catches a `401`, calls the refresh endpoint once (concurrent failures wait on that single call), and retries the failed request. If refresh fails, the session is cleared and the user is sent to the login page.
- On app start the frontend calls `GET /auth/me` to restore the session, so a page refresh does not log anyone out.
- Every response uses the same envelope, and the API layer unwraps it so components work with plain data.
- There are no WebSockets yet. Live status uses short-interval polling, and polling stops once a request is `resolved` or `cancelled`.

---

## 14. API overview

Base URL: `http://localhost:5000/api/v1`. Success responses use one envelope:

```json
{ "statusCode": 200, "data": {}, "message": "Human readable text", "success": true }
```

Errors use:

```json
{ "success": false, "statusCode": 400, "message": "Validation failed", "errors": [{ "field": "password", "message": "..." }] }
```

`errors` is only populated for validation failures. A stack trace is included only when `NODE_ENV=development`.

### Auth

| Method | Endpoint | Access |
|---|---|---|
| POST | `/auth/register` | public |
| POST | `/auth/login` | public |
| POST | `/auth/logout` | logged in |
| POST | `/auth/refresh-token` | refresh cookie |
| GET | `/auth/me` | logged in |

### Emergencies

| Method | Endpoint | Access |
|---|---|---|
| POST | `/emergency` | user |
| GET | `/emergency/my-requests` | user |
| GET | `/emergency/my-responses` | user |
| GET | `/emergency/nearby?lng&lat&maxDistance` | approved responder |
| GET | `/emergency/:id` | requester, assigned responder, admin, or approved responder while the request is open |
| PATCH | `/emergency/:id/accept` | approved responder, not the requester |
| PATCH | `/emergency/:id/responding` | assigned responder |
| PATCH | `/emergency/:id/resolve` | assigned responder |
| PATCH | `/emergency/:id/cancel` | the requester, only while open |

Coordinates are always `[longitude, latitude]`, the reverse of what the browser's geolocation API returns.

### Responder application

| Method | Endpoint | Access |
|---|---|---|
| POST | `/responder/apply` | user |

### Admin

| Method | Endpoint | Access |
|---|---|---|
| GET | `/admin/stats` | admin |
| GET | `/admin/users?role&responderStatus&skip&limit` | admin |
| GET | `/admin/users/:id` | admin |
| PATCH | `/admin/users/:id/responder` with `{ "status": "approved" }` or `"rejected"` | admin |
| PATCH | `/admin/users/:id/status` with `{ "isActive": true }` or `false` | admin |
| GET | `/admin/emergencies?status&skip&limit` | admin |

### Status codes used

| Code | Meaning in NearAid |
|---|---|
| 400 | Invalid input, or an invalid state change |
| 401 | Missing, invalid, or expired token, or wrong credentials |
| 403 | Authenticated but not allowed (wrong role, not approved, not your request, deactivated account) |
| 404 | Resource not found |
| 409 | Conflict: duplicate email, application already pending, or a request someone else just accepted |

---

## Emergency SOS and trusted contacts

Emergency SOS is an optional, additive feature behind two flags:

- Backend: `SOS_ENABLED=false`
- Frontend: `VITE_SOS_ENABLED=false`

When disabled, existing pages and APIs behave as before and no SOS routes are mounted.
The backend reuses the Emergency model for SOS incidents, with `source: "sos"` and
`type: "other"` / `severity: "critical"`. Trusted contacts and SMS notification records
use separate collections, so contact phone numbers do not appear in Emergency responses.

SMS configuration:

| Variable | Default | Purpose |
|---|---|---|
| `SMS_PROVIDER` | `console` | `console` only logs SMS; `twilio` enables Twilio |
| `TWILIO_ACCOUNT_SID` | unset | Twilio account SID |
| `TWILIO_AUTH_TOKEN` | unset | Twilio auth token |
| `TWILIO_FROM_NUMBER` | unset | Approved Twilio sender number |
| `PHONE_DEFAULT_REGION` | `IN` | Default region used for E.164 normalization |
| `OTP_TTL_SECONDS` | `300` | OTP lifetime |
| `OTP_SEND_COOLDOWN_SECONDS` | `60` | Minimum send interval |
| `OTP_MAX_ATTEMPTS` | `5` | Maximum OTP confirmation attempts |
| `SOS_LOCATION_UPDATE_INTERVAL_SECONDS` | `10` | Minimum normal location update interval |

Use `DB_NAME=nearaid_dev` for development and integration testing. Never run the SOS
feature tests or scripts against the production database. Twilio trial accounts may
message only verified recipient numbers, and Indian SMS sending has sender/regulatory
registration requirements. The console provider allows all SOS state and UI behavior
to be tested without carrier credentials.

Detailed request examples are available in [docs/sos_api.md](./docs/sos_api.md).

---

## 15. Setup instructions

### Prerequisites

- Node.js 18 or newer
- MongoDB running locally, or a MongoDB Atlas connection string

### Backend

```bash
cd Backend
npm install
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
```

Edit `.env` and set the two token secrets to **different** random values:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Seed the development database and start the server:

```bash
node scripts/seed_users.js   # WARNING: deletes all users and emergencies in the configured database
npm run dev                  # http://localhost:5000
```

Use `npm run dev` rather than `npm start` while developing. It restarts automatically on every file change, so you never test against stale code.

### Frontend

```bash
cd Frontend
npm install
cp .env.example .env
npm run dev                  # http://localhost:5173
```

The backend's CORS only allows the origin in `CORS_ORIGIN`, so run the frontend on port 5173 or change that value.

### Test accounts (development only)

Created by `scripts/seed_users.js`. All passwords are `password123`.

| Email | State |
|---|---|
| `admin1@example.com` | admin |
| `test@example.com` | user who has not applied to be a responder |
| `responder1@example.com` | user and approved responder |
| `applicant@example.com` | user with a pending application |

Never run the seed script against a database you care about, and never use these credentials anywhere public.

### Creating an admin on a real database

There is deliberately no way to become an admin through the app. Register normally, then promote the account directly:

```js
db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })
```

---

## 16. Security

**Implemented**

- Passwords hashed with bcrypt; password and refresh-token fields excluded from queries by default
- JWT in httpOnly cookies (unreachable from page scripts), short-lived access tokens, rotating refresh tokens
- Authorization enforced on the server for every protected action, including ownership and relationship checks
- A single request's details (location, phone numbers) restricted to the people involved, plus admins
- Server-side input validation with consistent error responses
- Registration ignores any client-supplied role, so nobody can sign up as an admin
- Secrets and `.env` files are git-ignored; only `.env.example` templates are committed

**Not yet implemented (see the roadmap)**

- Rate limiting on login and registration
- Security-headers middleware
- Checking `isActive` on every request (today it is checked at login only)
- Automated security and access-control tests

---

## 17. Key engineering decisions

If someone asks "what is technically interesting here", these are the real answers.

1. **Concurrency-safe accept.** Two responders can never both claim one request. The status check is part of an atomic database filter, not a separate read, so there is no race window.
2. **A deliberately layered backend.** Each layer has one job. Services never see HTTP objects, so business rules are testable and reusable outside Express.
3. **One account, two modes.** Responder ability is a status set by an admin, not a separate account type. Route protection asks "is this an approved responder?", and request-level permissions are decided by the viewer's relationship to that request.
4. **Preventing self-dealing.** A user cannot accept their own request, and the nearby list hides their own requests.
5. **Read-side access control.** Sensitive request details are not visible to every logged-in user. This is easy to forget, and it was a real gap in an earlier version that was found and fixed.
6. **Silent session renewal.** Short-lived access tokens give the security benefit of expiry without logging users out every 15 minutes.
7. **Geospatial matching with MongoDB's native `2dsphere` index and `$near`**, rather than computing distances in application code.
8. **Honest scope.** Verification is admin-attested, not automated, and that is documented as a decision rather than hidden.

---

## 18. Known limitations

Listed up front so nobody has to discover them.

- **Responder review is manual.** No ID check, phone verification, or background check.
- **Nearby results include exact coordinates.** Responders can see precisely where a request is before accepting it. Returning only an approximate location until acceptance is planned. Until then, the interface should not claim the location is hidden.
- **Deactivation takes effect at the next login.** An already-issued access token stays valid until it expires (at most 15 minutes).
- **Updates use polling,** so a status change can take several seconds to appear.
- **No notifications, chat, ratings, profile editing, or password reset yet.** The notification bell is a placeholder.
- **No automated tests yet.**
- **An unclaimed request stays `open`.** There is no automatic escalation beyond on-screen advice to call 112.
- **A responder's live location is not stored,** so "nearby" is based on the location the browser reports when the screen is opened.

---

## 19. Roadmap

- [ ] **Hardening:** security headers, rate limiting on auth routes, `isActive` check on every request, health endpoint, database indexes
- [ ] **Tests:** unit tests for the service layer, a concurrency test proving two simultaneous accepts produce exactly one success, access-control tests for `GET /emergency/:id`, one end-to-end flow test
- [ ] **Real-time:** push status changes with Socket.io instead of polling
- [ ] **Product depth:** approximate locations before acceptance, responder live location and ETA, automatic escalation for unclaimed requests, abuse reporting, audit log
- [ ] **DevOps:** Docker, GitHub Actions CI (lint, test, build on every push)
- [ ] **Deployment on AWS:** MongoDB Atlas, backend on EC2 behind Nginx, frontend on S3 and CloudFront
- [ ] **Documentation:** architecture diagram, screenshots, short demo video

---

## 20. Contributing workflow

- **Branches:** `feat/short-name`, `fix/short-name`, `chore/short-name`, `docs/short-name`
- **Commits:** [Conventional Commits](https://www.conventionalcommits.org/), for example `feat(emergency): ...`, `fix(auth): ...`, `test: ...`, `docs: ...`
- **Process:** each roadmap item is an issue, built on its own branch, and merged into `main` through a pull request.

---

## License

MIT. This is a personal learning project.