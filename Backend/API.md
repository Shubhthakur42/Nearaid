# NearAid — API Documentation

Base URL (local dev): `http://localhost:5000/api/v1`

All request/response bodies are JSON unless stated otherwise.

---

## Table of Contents

1. [Conventions](#conventions)
2. [Authentication](#authentication)
3. [Auth Module](#auth-module)
   - [Register](#1-register)
   - [Login](#2-login)
   - [Logout](#3-logout)
   - [Refresh Access Token](#4-refresh-access-token)
   - [Get Current User](#5-get-current-user)
4. [Emergency Module](#emergency-module)
   - [Create Emergency Request](#1-create-emergency-request)
   - [Get Emergency By ID](#2-get-emergency-by-id)
   - [Get My Requests (Requester)](#3-get-my-requests-requester)
   - [Get My Responses (Responder)](#4-get-my-responses-responder)
   - [Get Nearby Open Requests (Responder)](#5-get-nearby-open-requests-responder)
   - [Accept Request (Responder)](#6-accept-request-responder)
   - [Mark Responding (Responder)](#7-mark-responding-responder)
   - [Mark Resolved (Responder)](#8-mark-resolved-responder)
   - [Cancel Request (Requester)](#9-cancel-request-requester)
5. [Error Response Shape](#error-response-shape)
6. [Status Codes Reference](#status-codes-reference)
7. [Data Models](#data-models)

---

## Conventions

### Success response shape
Every successful response follows this exact shape:

```json
{
  "statusCode": 200,
  "data": { },
  "message": "Human readable message",
  "success": true
}
```

- `data` — the actual payload. Can be an object, an array, `{}`, or `null`.
- `message` — safe to show directly in a toast/notification on the frontend.
- `success` — always `true` for 2xx responses.

### Error response shape
See [Error Response Shape](#error-response-shape) below — always check `success: false` to detect an error, not just the HTTP status code, since some frontend HTTP clients swallow status codes in certain configs.

### Auth requirement icons used below
- 🔓 Public — no token needed
- 🔒 Protected — valid access token required
- 🎭 Role-gated — protected **and** restricted to a specific role

---

## Authentication

NearAid uses **JWT-based authentication** with two tokens:

| Token | Lifetime | Purpose |
|---|---|---|
| `accessToken` | 15 minutes | Sent with every protected request |
| `refreshToken` | 7 days | Used only to obtain a new `accessToken` when it expires |

### Two ways to send the access token (pick one per client type)

**1. Cookies (used automatically by the web app)**
On login, the server sets `accessToken` and `refreshToken` as `httpOnly` cookies. The browser sends these automatically on every subsequent request to the same domain — the frontend does **not** need to manually attach anything, as long as requests are made with `credentials: "include"` (fetch) or `withCredentials: true` (axios).

```js
// axios example
axios.defaults.withCredentials = true;
```

**2. Authorization header (used by mobile apps / non-cookie clients)**
```
Authorization: Bearer <accessToken>
```
Store the `accessToken` from the login response body and attach it manually to every protected request.

> **Frontend tip:** implement both. Use cookies for the React web app (simpler, no manual token storage needed), but keep the header fallback wired in your API client since the same backend will serve the future React Native app.

### Token expiry handling (important for frontend)
When `accessToken` expires, protected routes return:
```json
{ "success": false, "statusCode": 401, "message": "Invalid or expired access token" }
```
On receiving this, the frontend should silently call `POST /auth/refresh-token`, then retry the original request. This is a standard axios interceptor pattern — recommended to implement once, globally, rather than per-request.

---

## Auth Module

Base path: `/api/v1/auth`

### 1. Register
Create a new user account (requester, responder, or admin).

**🔓 Public**

```
POST /api/v1/auth/register
```

**Request body:**
```json
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "password123",
  "role": "requester",
  "phone": "9876543210"
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| `name` | string | ✅ | |
| `email` | string | ✅ | Must be unique; lowercased and trimmed server-side |
| `password` | string | ✅ | Minimum 8 characters |
| `role` | string | ❌ | One of `requester`, `responder`, `admin`. Defaults to `requester` if omitted |
| `phone` | string | ❌ | |

**Success response — `201 Created`:**
```json
{
  "statusCode": 201,
  "data": {
    "_id": "6a8779ebfb16e8a18bcd6a5d",
    "name": "Test User",
    "email": "test@example.com",
    "role": "requester",
    "isVerified": false,
    "createdAt": "2026-08-20T22:04:27.285Z",
    "updatedAt": "2026-08-20T22:04:27.285Z"
  },
  "message": "User registered successfully",
  "success": true
}
```
Note: `password` is never returned, ever, in any response.

**Possible errors:**
| Status | Message | Cause |
|---|---|---|
| 409 | `User with this email already exists` | Duplicate email |
| 400 | (Mongoose validation message) | Missing/invalid field (e.g. password too short) |

**Frontend notes:**
- `isVerified` will always be `false` on registration — this is only relevant for `responder` role. Responders must be verified (currently via admin/DB) before they can accept emergency requests.
- Do not auto-login after register — require an explicit login call, since no tokens/cookies are issued by this endpoint.

---

### 2. Login
Authenticate and receive tokens.

**🔓 Public**

```
POST /api/v1/auth/login
```

**Request body:**
```json
{
  "email": "test@example.com",
  "password": "password123"
}
```

**Success response — `200 OK`:**
```json
{
  "statusCode": 200,
  "data": {
    "user": {
      "_id": "6a8779ebfb16e8a18bcd6a5d",
      "name": "Test User",
      "email": "test@example.com",
      "role": "requester",
      "isVerified": false,
      "createdAt": "2026-08-20T22:04:27.285Z",
      "updatedAt": "2026-08-20T22:06:04.716Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "message": "Login successful",
  "success": true
}
```

Also sets two `httpOnly` cookies: `accessToken` (15 min) and `refreshToken` (7 days).

**Possible errors:**
| Status | Message | Cause |
|---|---|---|
| 401 | `Invalid email or password` | Wrong email, or wrong password (same message for both, deliberately, to avoid leaking which emails are registered) |

**Frontend notes:**
- Store `data.user` in your auth/global state (e.g. Redux, Zustand, Context).
- `data.accessToken` only needs to be manually stored if you're using the header-based auth strategy instead of cookies.
- The cookie-based tokens are set automatically by the browser — no frontend code needed to store them.

---

### 3. Logout
Invalidate the current session.

**🔒 Protected**

```
POST /api/v1/auth/logout
```

**Request body:** none

**Success response — `200 OK`:**
```json
{
  "statusCode": 200,
  "data": {},
  "message": "Logout successful",
  "success": true
}
```

Clears both cookies server-side. If using header-based auth, the frontend must also discard its locally stored `accessToken` manually — the server only invalidates the stored `refreshToken`, it cannot force-delete a token from client memory/localStorage.

**Possible errors:**
| Status | Message | Cause |
|---|---|---|
| 401 | `Unauthorized request — no token provided` | No valid access token sent |

---

### 4. Refresh Access Token
Exchange a valid refresh token for a new access token (and a rotated refresh token).

**🔓 Public** (but requires a valid `refreshToken`, sent via cookie or body)

```
POST /api/v1/auth/refresh-token
```

**Request body (only needed if not using cookies):**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Success response — `200 OK`:**
```json
{
  "statusCode": 200,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "message": "Access token refreshed",
  "success": true
}
```
Also re-sets both cookies with new values (refresh token rotation — the old refresh token becomes invalid the moment a new one is issued).

**Possible errors:**
| Status | Message | Cause |
|---|---|---|
| 401 | `Refresh token is required` | No refresh token found in cookie or body |
| 401 | `Invalid or expired refresh token` | Token malformed, expired, or signature invalid |
| 401 | `Invalid refresh token` | User no longer exists |
| 401 | `Refresh token is expired or already used` | Token doesn't match the one currently stored — likely already rotated (reused old token) |

**Frontend notes:**
- This is the endpoint your axios/fetch interceptor should call automatically when any protected request returns 401 due to an expired access token.
- After a successful refresh, retry the original failed request once, then continue normally.
- If refresh itself fails (any of the errors above), treat it as a full logout — clear local user state and redirect to login. Do not retry in a loop.

---

### 5. Get Current User
Fetch the logged-in user's own profile — useful on app load to check if a session is still valid.

**🔒 Protected**

```
GET /api/v1/auth/me
```

**Success response — `200 OK`:**
```json
{
  "statusCode": 200,
  "data": {
    "_id": "6a8779ebfb16e8a18bcd6a5d",
    "name": "Test User",
    "email": "test@example.com",
    "role": "requester",
    "isVerified": false,
    "createdAt": "2026-08-20T22:04:27.285Z",
    "updatedAt": "2026-08-20T22:06:04.716Z"
  },
  "message": "Current user fetched",
  "success": true
}
```

**Possible errors:**
| Status | Message | Cause |
|---|---|---|
| 401 | `Unauthorized request — no token provided` | Not logged in / cookies cleared |
| 401 | `Invalid or expired access token` | Token expired — trigger refresh flow |
| 401 | `User no longer exists` | User was deleted after token was issued |

**Frontend notes:**
- Call this once on app boot (e.g. in your root layout / auth provider) to restore session state on page refresh, since React state is lost on reload but the httpOnly cookie persists.
- If this fails with 401 even after a refresh attempt, the user is genuinely logged out.

---

## Emergency Module

Base path: `/api/v1/emergency`

**Every route in this module requires a valid access token.** Role restrictions are noted per-endpoint.

### 1. Create Emergency Request
Submit a new emergency/SOS request.

**🎭 Requester only**

```
POST /api/v1/emergency
```

**Request body:**
```json
{
  "type": "medical",
  "severity": "high",
  "description": "Person collapsed near the market",
  "coordinates": [77.2090, 28.6139]
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| `type` | string | ✅ | One of: `medical`, `accident`, `harassment`, `lost_person`, `other` |
| `severity` | string | ❌ | One of: `low`, `medium`, `high`, `critical`. Defaults to `medium` |
| `description` | string | ❌ | Max 500 characters |
| `coordinates` | `[number, number]` | ✅ | `[longitude, latitude]` — **note the order**, this is GeoJSON convention, not `[lat, lng]` |

**Success response — `201 Created`:**
```json
{
  "statusCode": 201,
  "data": {
    "_id": "6a9a7aca154bc0e7189f7f9f",
    "requester": "6a8779ebfb16e8a18bcd6a5d",
    "type": "medical",
    "severity": "high",
    "description": "Person collapsed near the market",
    "location": {
      "type": "Point",
      "coordinates": [77.2090, 28.6139]
    },
    "status": "open",
    "responder": null,
    "acceptedAt": null,
    "respondingAt": null,
    "resolvedAt": null,
    "createdAt": "2026-09-04T08:01:14.915Z",
    "updatedAt": "2026-09-04T08:01:14.915Z"
  },
  "message": "Emergency request created",
  "success": true
}
```

**Possible errors:**
| Status | Message | Cause |
|---|---|---|
| 400 | `Valid location coordinates are required` | `coordinates` missing or not a 2-element array |
| 403 | `You do not have permission to perform this action` | Called by a non-requester (e.g. a responder account) |

**Frontend notes:**
- Get `coordinates` from the browser's Geolocation API (`navigator.geolocation.getCurrentPosition`). Remember it returns `{latitude, longitude}` — you must reorder into `[longitude, latitude]` before sending.
- Save the returned `_id` — you'll need it to poll status or show a live tracking screen.

---

### 2. Get Emergency By ID
Fetch full details of a single emergency request, with requester and responder populated.

**🔒 Any authenticated user**

```
GET /api/v1/emergency/:id
```

**Success response — `200 OK`:**
```json
{
  "statusCode": 200,
  "data": {
    "_id": "6a9a7aca154bc0e7189f7f9f",
    "requester": {
      "_id": "6a8779ebfb16e8a18bcd6a5d",
      "name": "Test User",
      "email": "test@example.com",
      "phone": "9876543210"
    },
    "responder": {
      "_id": "6a9a76f6154bc0e7189f7f98",
      "name": "Responder One",
      "email": "responder1@example.com",
      "phone": null
    },
    "type": "medical",
    "severity": "high",
    "status": "resolved",
    "location": { "type": "Point", "coordinates": [77.2090, 28.6139] },
    "acceptedAt": "2026-09-04T10:54:05.128Z",
    "respondingAt": "2026-09-04T10:55:28.895Z",
    "resolvedAt": "2026-09-04T10:56:26.924Z",
    "createdAt": "2026-09-04T08:01:14.915Z",
    "updatedAt": "2026-09-04T10:56:26.925Z"
  },
  "message": "Emergency request fetched",
  "success": true
}
```

Note: `requester` and `responder` are full objects here (populated), unlike in list endpoints where they're just ID strings — see notes below.

**Possible errors:**
| Status | Message | Cause |
|---|---|---|
| 404 | `Emergency request not found` | Invalid or non-existent `id` |

**Frontend notes:**
- Use this for a detail/tracking screen — it's the only endpoint that gives you requester/responder names and contact info directly, without a second lookup.
- Good candidate for polling (e.g. every 5–10s) on a "live status" screen while status is `open`/`accepted`/`responding`, to reflect real-time updates until WebSockets are added later.

---

### 3. Get My Requests (Requester)
List the logged-in requester's own emergency request history.

**🎭 Requester only**

```
GET /api/v1/emergency/my-requests?skip=0&limit=20
```

**Query params:**
| Param | Type | Default | Notes |
|---|---|---|---|
| `skip` | number | `0` | For pagination |
| `limit` | number | `20` | Max items per page |

**Success response — `200 OK`:**
```json
{
  "statusCode": 200,
  "data": [
    {
      "_id": "6a9a7aca154bc0e7189f7f9f",
      "requester": "6a8779ebfb16e8a18bcd6a5d",
      "type": "medical",
      "severity": "high",
      "status": "resolved",
      "responder": "6a9a76f6154bc0e7189f7f98",
      "location": { "type": "Point", "coordinates": [77.2090, 28.6139] },
      "acceptedAt": "2026-09-04T10:54:05.128Z",
      "respondingAt": "2026-09-04T10:55:28.895Z",
      "resolvedAt": "2026-09-04T10:56:26.924Z",
      "createdAt": "2026-09-04T08:01:14.915Z",
      "updatedAt": "2026-09-04T10:56:26.925Z"
    }
  ],
  "message": "Your emergency requests fetched",
  "success": true
}
```

Note: `requester` and `responder` here are plain ID strings, **not populated objects** — use [Get Emergency By ID](#2-get-emergency-by-id) if you need names/contact info for a specific item in this list (e.g. when the user taps into one).

**Frontend notes:**
- Sorted newest-first automatically.
- Empty array `[]` (not an error) if the user has no requests yet — render an empty state, not an error state.

---

### 4. Get My Responses (Responder)
List emergency requests the logged-in responder has responded to.

**🎭 Responder only**

```
GET /api/v1/emergency/my-responses?skip=0&limit=20
```

Same query params, response shape, and pagination behavior as [Get My Requests](#3-get-my-requests-requester), but filtered by `responder` instead of `requester`.

---

### 5. Get Nearby Open Requests (Responder)
Find open emergency requests near a given location — this is the responder's main "incoming requests" feed.

**🎭 Responder only**

```
GET /api/v1/emergency/nearby?lng=77.2090&lat=28.6139&maxDistance=5000
```

**Query params:**
| Param | Type | Required | Notes |
|---|---|---|---|
| `lng` | number | ✅ | Longitude of responder's current location |
| `lat` | number | ✅ | Latitude of responder's current location |
| `maxDistance` | number | ❌ | Search radius in **meters**. Defaults to `5000` (5km) |

**Success response — `200 OK`:**
```json
{
  "statusCode": 200,
  "data": [
    {
      "_id": "6a9a7aca154bc0e7189f7f9f",
      "requester": "6a8779ebfb16e8a18bcd6a5d",
      "type": "medical",
      "severity": "high",
      "status": "open",
      "responder": null,
      "location": { "type": "Point", "coordinates": [77.2090, 28.6139] },
      "createdAt": "2026-09-04T08:01:14.915Z"
    }
  ],
  "message": "Nearby open requests fetched",
  "success": true
}
```

Results are sorted by proximity automatically (MongoDB `$near` returns nearest-first).

**Possible errors:**
| Status | Message | Cause |
|---|---|---|
| 400 | `lng and lat query params are required` | Missing coordinates |

**Frontend notes:**
- Poll this endpoint periodically (e.g. every 10–15s) on the responder's home screen while they're "on duty," or trigger a manual refresh button.
- Only shows requests with `status: "open"` — once accepted by anyone, it disappears from everyone else's nearby feed automatically.

---

### 6. Accept Request (Responder)
Claim an open emergency request.

**🎭 Responder only, and must be verified (`isVerified: true`)**

```
PATCH /api/v1/emergency/:id/accept
```

**Request body:** none

**Success response — `200 OK`:**
```json
{
  "statusCode": 200,
  "data": {
    "_id": "6a9a7aca154bc0e7189f7f9f",
    "status": "accepted",
    "responder": "6a9a76f6154bc0e7189f7f98",
    "acceptedAt": "2026-09-04T10:54:05.128Z",
    "...": "..."
  },
  "message": "Emergency request accepted",
  "success": true
}
```

**Possible errors:**
| Status | Message | Cause |
|---|---|---|
| 403 | `Only responders can accept emergency requests` | Called by non-responder role |
| 403 | `Only verified responders can accept emergency requests` | Responder account not yet verified |
| 404 | `Emergency request not found` | Invalid `id` |
| 409 | `This request has already been accepted by another responder` | **Race condition case** — someone else accepted it first, or it's no longer in `open` status |

**Frontend notes:**
- **Always handle the 409 case explicitly** — this is expected, normal behavior when two responders tap "accept" at nearly the same time. Show a clear message like "This request was just accepted by someone else" and refresh the nearby list, rather than treating it as a generic error.
- After a successful accept, redirect the responder to the request's detail/tracking screen.

---

### 7. Mark Responding (Responder)
Signal that the assigned responder is actively en route / on scene.

**🎭 Must be the responder assigned to this specific request**

```
PATCH /api/v1/emergency/:id/responding
```

**Request body:** none

**Success response — `200 OK`:** same shape as Accept, with `status: "responding"` and `respondingAt` set.

**Possible errors:**
| Status | Message | Cause |
|---|---|---|
| 403 | `You are not the assigned responder for this request` | Someone other than the assigned responder is calling this |
| 400 | `Cannot mark responding from status "X"` | Request isn't currently in `accepted` status (e.g. already resolved) |
| 404 | `Emergency request not found` | Invalid `id` |

---

### 8. Mark Resolved (Responder)
Close out an emergency request once handled.

**🎭 Must be the responder assigned to this specific request**

```
PATCH /api/v1/emergency/:id/resolve
```

**Request body:** none

**Success response — `200 OK`:** same shape, with `status: "resolved"` and `resolvedAt` set.

**Possible errors:**
| Status | Message | Cause |
|---|---|---|
| 403 | `You are not the assigned responder for this request` | Wrong responder |
| 400 | `Cannot resolve from status "X"` | Request must currently be `accepted` or `responding` |
| 404 | `Emergency request not found` | Invalid `id` |

**Frontend notes:**
- Once resolved, hide the accept/responding/resolve action buttons on the UI — this is a terminal state, no further transitions are allowed by the backend from here.

---

### 9. Cancel Request (Requester)
Allow the original requester to cancel their own request — only while it's still unclaimed.

**🎭 Must be the original requester of this specific request**

```
PATCH /api/v1/emergency/:id/cancel
```

**Request body:** none

**Success response — `200 OK`:** same shape, with `status: "cancelled"`.

**Possible errors:**
| Status | Message | Cause |
|---|---|---|
| 403 | `You can only cancel your own emergency requests` | Not the original requester |
| 400 | `Only open requests can be cancelled` | Already accepted/responding/resolved — can't cancel past this point |
| 404 | `Emergency request not found` | Invalid `id` |

**Frontend notes:**
- Only show a "Cancel" button on the requester's own tracking screen while `status === "open"`. Hide it the moment `status` becomes `accepted` or later.

---

## Error Response Shape

Every error (any 4xx/5xx) follows this shape:

```json
{
  "success": false,
  "statusCode": 404,
  "message": "Emergency request not found",
  "errors": [],
  "stack": "... (development only, never present in production)"
}
```

**Frontend implementation tip:** always check `success === false` to detect errors, and display `message` directly — it's already written to be user-facing and safe to show. Never display `stack`; it won't exist in production builds anyway (`NODE_ENV=production` strips it).

---

## Status Codes Reference

| Code | Meaning | When it appears |
|---|---|---|
| 200 | OK | Successful GET/PATCH/POST (non-creation) |
| 201 | Created | Successful resource creation (register, create emergency) |
| 400 | Bad Request | Invalid input / invalid state transition |
| 401 | Unauthorized | Missing/invalid/expired token, or wrong credentials |
| 403 | Forbidden | Valid token, but role/ownership doesn't permit this action |
| 404 | Not Found | Resource (user/emergency) doesn't exist, or unmatched route |
| 409 | Conflict | Concurrent action conflict (e.g. two responders accepting the same request) |
| 500 | Internal Server Error | Unexpected server-side failure |

---

## Data Models

### User

| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `name` | string | |
| `email` | string | unique |
| `password` | string | never returned in any response |
| `role` | `"requester" \| "responder" \| "admin"` | |
| `phone` | string | optional |
| `isVerified` | boolean | only meaningful for `responder` role; must be `true` to accept requests |
| `location` | GeoJSON Point | optional; used for responder proximity matching (not yet exposed via a dedicated "update my location" endpoint — planned) |
| `createdAt` / `updatedAt` | Date | |

### Emergency

| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `requester` | ObjectId (ref: User) | populated only on [Get By ID](#2-get-emergency-by-id) |
| `responder` | ObjectId (ref: User) \| `null` | set once accepted; populated only on Get By ID |
| `type` | `"medical" \| "accident" \| "harassment" \| "lost_person" \| "other"` | |
| `severity` | `"low" \| "medium" \| "high" \| "critical"` | default: `"medium"` |
| `description` | string | optional, max 500 chars |
| `location` | GeoJSON Point | `{ type: "Point", coordinates: [lng, lat] }` |
| `status` | `"open" \| "accepted" \| "responding" \| "resolved" \| "cancelled"` | see state diagram below |
| `acceptedAt` / `respondingAt` / `resolvedAt` | Date \| `null` | set at each transition |
| `createdAt` / `updatedAt` | Date | |

### Emergency status state machine

```
        ┌──────┐
        │ open │
        └───┬──┘
      ┌──────┴───────┐
      │              │
  accept()      cancel() [requester only, only while open]
      │              │
      ▼              ▼
 ┌──────────┐   ┌───────────┐
 │ accepted │   │ cancelled │  (terminal)
 └────┬─────┘   └───────────┘
      │
  markResponding()
      │
      ▼
 ┌────────────┐
 │ responding │
 └─────┬──────┘
       │
  markResolved()
       │
       ▼
  ┌──────────┐
  │ resolved │  (terminal)
  └──────────┘
```

Note: `resolve` can be called directly from `accepted` too (skipping `responding` is allowed — e.g. a false alarm resolved immediately after acceptance).

---

*Document generated for the NearAid backend. Update this file whenever a new module (Admin, Responder location updates, etc.) is added.*
