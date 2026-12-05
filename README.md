# Fayidh

**SWE 363 — Web Engineering Term Project (Team 5)**

Fayidh is a web-based marketplace that helps organizations sell or donate surplus materials and equipment. Organizations publish listings for items they no longer need, while eligible users browse available materials and submit purchase or donation requests. The project encourages reuse and reduces unnecessary waste.

## Features

The application is organized into five modules:

- **M1 — Authentication and Profiles:** Registration (organization / university student), email activation, student verification, login with lockout, profiles, password change, and My Requests.
- **M2 — Browse Listings:** Home page, browsing with search and filters, listing details, and admin listing moderation.
- **M3 — Seller Listings:** Create, view, edit, and remove listings; sale or donation; item details; up to 5 images; validation.
- **M4 — Requests:** Purchase and donation requests, seller incoming requests, accept (stock is reduced) or reject with a reason.
- **M5 — Administration:** Admin login, dashboard, user management (suspend / reactivate), and category management.

Access is role-based (guest, student, organization, admin). The server checks the role **and** the account status on every protected request, so a suspended account is blocked immediately.

## Technology Stack

| Part | Technologies |
| --- | --- |
| Front end | React 19, React Router 7, Vite 6, CSS |
| Back end | Node.js 18+, Express 4, Mongoose 8 |
| Database | MongoDB (MongoDB Atlas in production) |
| Security | bcryptjs (password hashing), JSON Web Tokens (login sessions), Helmet (HTTP headers), CORS |
| Testing | Node.js test runner + mongodb-memory-server (API), Vitest (front-end rules) |

## Requirements

- Node.js 18 or newer and npm (`node --version`)
- A MongoDB database: a free **MongoDB Atlas** cluster (recommended) or a local MongoDB
- Git

## Setup and Installation

1. Clone the repository and open it:

   ```bash
   git clone https://github.com/lluja1n/Phase4-Fayidh.git
   cd Phase4-Fayidh
   ```

2. Install the front-end and back-end packages:

   ```bash
   npm install
   npm install --prefix server
   ```

3. Create the server settings file. Copy `server/.env.example` to `server/.env` and fill in your own values (see [Environment Variables](#environment-variables)).

4. Load the demo data and create the admin account (this deletes existing Fayidh data first):

   ```bash
   npm run seed --prefix server
   ```

5. Start the back end (port 5000) and, in a second terminal, the front end (port 5173):

   ```bash
   npm run server
   npm run dev
   ```

6. Open `http://localhost:5173/`. Vite forwards every `/api` call to the Express server.

**Windows PowerShell note:** if PowerShell blocks `npm`, use `npm.cmd` (for example `npm.cmd run dev`).

## Environment Variables

All variables live in `server/.env` (never commit this file; `.gitignore` already excludes it). `server/.env.example` lists them with placeholder values only.

| Variable | Required | Description | Example |
| --- | --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB connection string (Atlas → Connect → Drivers) | `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/fayidh` |
| `JWT_SECRET` | Yes | Long random text used to sign login tokens | `a-long-random-string` |
| `JWT_EXPIRES_IN` | No | How long a login lasts (default `7d`) | `7d` |
| `ADMIN_EMAIL` | For seeding | Email of the admin account created by the seed script | `admin@fayidh.com` |
| `ADMIN_PASSWORD` | For seeding | Password of that admin account | (choose your own) |
| `PORT` | No | API port (default `5000`) | `5000` |
| `CLIENT_ORIGIN` | No | Front-end address(es) allowed by CORS, comma-separated | `http://localhost:5173` |
| `NODE_ENV` | No | `production` on the hosting platform (the server then also serves the React build) | `production` |

There is **no admin sign-up**: the only admin account is created by the seed script from `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

## Demo Accounts (after seeding)

All non-admin demo users have the password `Fayidh123`. The admin password is provided separately in the Blackboard submission.

| Role | Email | Notes |
| --- | --- | --- |
| Admin | `admin@fayidh.com` | Log in at `/admin/login` only |
| Organization — Business | `sara@alnoor.com` | Sells and buys; cannot request donations |
| Organization — Educational | `khalid@dtc.edu.sa` | Sells, buys, and requests donations |
| Organization — Business | `mona@greenbuild.com` | Has pending requests on its listings |
| Organization — Suspended | `omar@fakesupplies.com` | Login is blocked |
| Student — Verified | `442001234@iau.edu.sa` | Use "Log in with University Email" |
| Student — Not verified | `s202312345@kfupm.edu.sa` | Must verify before sending requests |

There is no email service yet: activation and verification links are returned by the API as `demoEmail` and shown in the **Demo inbox** box on the Check Email and Verify Student pages.

## Available Commands

| Command | Where | Purpose |
| --- | --- | --- |
| `npm run dev` | root | Start the Vite development server (front end) |
| `npm run server` | root | Start the Express API with auto-restart |
| `npm run build` | root | Build the front end into `dist/` |
| `npm start` | root | Start the API in production (also serves `dist/`) |
| `npm run test` / `npm run lint` | root | Front-end unit tests / lint |
| `npm test --prefix server` | root | API tests (in-memory MongoDB, no Atlas needed) |
| `npm run seed --prefix server` | root | Load the demo data and the admin account |

## Project Structure

```text
Phase4-Fayidh/
├── public/                    # Static images
├── src/                       # React front end
│   ├── api/client.js          # Calls the API (adds the login token)
│   ├── components/            # Shared UI and layout
│   ├── context/AppContext.jsx # Shared state loaded from the API
│   ├── pages/m1-auth … m5-admin
│   ├── styles/ · utils/ · App.jsx · main.jsx
├── server/                    # Express + MongoDB back end
│   ├── src/
│   │   ├── config/            # Environment variables and database connection
│   │   ├── models/            # Mongoose schemas: User, Listing, Request, Category
│   │   ├── middleware/        # Login check, roles, validation, error handling
│   │   ├── controllers/       # Logic for each module
│   │   ├── routes/            # One *.routes.js file per area (loaded automatically)
│   │   ├── utils/             # Validators, business rules, tokens
│   │   ├── seed/              # Demo data + seed script
│   │   ├── app.js             # Express app
│   │   └── server.js          # Entry point
│   ├── tests/                 # API tests (one file per member)
│   └── .env.example
├── package.json · vite.config.js
```

## API Documentation

Base URL: `/api` (for example `http://localhost:5000/api` in development).

- Requests and responses use JSON (`Content-Type: application/json`).
- Protected routes need the header `Authorization: Bearer <token>` (the token comes from `POST /api/auth/login`).
- Errors always look like `{ "error": "message", "code": "optional-code", "fields": { "field": "message" } }`.

| Status | Meaning |
| --- | --- |
| 200 / 201 | Success / created |
| 400 | Validation failed (`fields` lists each problem) |
| 401 | Not logged in, or wrong email / password |
| 403 | Logged in but not allowed (wrong role, suspended, not your listing …) |
| 404 | Not found |
| 409 | Conflict (duplicate email or category, request no longer pending, category in use …) |
| 410 | Link expired, or listing no longer available |
| 413 | Request too large (images) |
| 423 | Login locked for 15 minutes after too many wrong passwords |

### Overview

| Method | Route | Access | Module |
| --- | --- | --- | --- |
| POST | `/api/auth/register/organization` | Public | M1 |
| POST | `/api/auth/register/student` | Public | M1 |
| POST | `/api/auth/activate/:token` | Public | M1 |
| POST | `/api/auth/activation/resend` | Public | M1 |
| POST | `/api/auth/login` | Public | M1 |
| GET | `/api/auth/me` | Logged in | M1 |
| POST | `/api/auth/verify-student` | Student | M1 |
| POST | `/api/auth/verification/resend` | Student | M1 |
| POST | `/api/auth/forgot-password` | Public | M1 |
| PUT | `/api/users/me` | Logged in | M1 |
| PUT | `/api/users/me/password` | Logged in | M1 |
| GET | `/api/users/me/requests` | Organization, Student | M1 |
| PATCH | `/api/users/me/requests/:id/cancel` | Organization, Student | M1 |
| GET | `/api/listings` | Public | M2 |
| GET | `/api/listings/:id` | Public | M2 |
| GET | `/api/admin/listings` | Admin | M2 |
| GET | `/api/admin/listings/:id` | Admin | M2 |
| PATCH | `/api/admin/listings/:id/remove` | Admin | M2 |
| GET | `/api/seller/listings` | Organization | M3 |
| GET | `/api/seller/listings/:id` | Organization (owner) | M3 |
| POST | `/api/seller/listings` | Organization | M3 |
| PUT | `/api/seller/listings/:id` | Organization (owner) | M3 |
| DELETE | `/api/seller/listings/:id` | Organization (owner) | M3 |
| POST | `/api/requests` | Organization, Student | M4 |
| GET | `/api/seller/requests` | Organization | M4 |
| GET | `/api/seller/requests/:id` | Organization (listing owner) | M4 |
| PATCH | `/api/seller/requests/:id/accept` | Organization (listing owner) | M4 |
| PATCH | `/api/seller/requests/:id/reject` | Organization (listing owner) | M4 |
| GET | `/api/categories` | Public | M5 |
| POST | `/api/categories` | Admin | M5 |
| PUT | `/api/categories/:id` | Admin | M5 |
| DELETE | `/api/categories/:id` | Admin | M5 |
| GET | `/api/admin/stats` | Admin | M5 |
| GET | `/api/admin/users` | Admin | M5 |
| GET | `/api/admin/users/:id` | Admin | M5 |
| PATCH | `/api/admin/users/:id/status` | Admin | M5 |
| GET | `/api/admin/requests` | Admin | M5 |
| GET | `/api/health` | Public | — |

### M1 — Authentication, Profiles and My Requests

**POST `/api/auth/register/organization`** — creates a *pending* organization account (FR 3.1.1).

```json
// request
{ "name": "Eastern Labs", "orgType": "educational", "contactName": "Huda Saleh", "city": "Khobar",
  "email": "huda@easternlabs.com", "phone": "0551112222", "password": "Secure123" }
// 201 response
{ "user": { "id": "665f…", "role": "organization", "status": "pending", "email": "huda@easternlabs.com", … },
  "message": "Account created. Check your email to activate it.",
  "demoEmail": { "kind": "activation", "token": "9c1e…" } }
// 409 response (email already used)
{ "error": "This email is already registered.", "fields": { "email": "This email is already registered." } }
```

**POST `/api/auth/register/student`** — university email only (`.edu` / `.edu.sa`); returns a login token and a verification link (FR 3.1.3).

**POST `/api/auth/activate/:token`** — activates the account. `404` invalid link · `410` expired (24 hours).

**POST `/api/auth/login`** (FR 3.1.2)

```json
// request — portal: "user" (default) or "admin"; mode: "organization" or "student" (optional)
{ "email": "sara@alnoor.com", "password": "Fayidh123", "portal": "user", "mode": "organization" }
// 200 response
{ "user": { "id": "665f…", "role": "organization", "name": "Al Noor Factory", … }, "token": "eyJhbGciOi…" }
// errors: 401 { "error": "Incorrect email or password.", "code": "wrong" }
//         423 { "error": "Too many attempts. Try again in 15 minutes.", "code": "locked" }   (5 tries, 3 for admin)
//         403 codes: "not-activated", "suspended", "use-admin", "not-admin", "is-student", "not-student"
```

**GET `/api/auth/me`** — the logged-in user. **POST `/api/auth/verify-student`** `{ "token": "…" }` — verifies the student (FR 3.1.4).
**POST `/api/auth/forgot-password`** `{ "email": "…" }` — always the same answer, so it never reveals which emails exist.

**PUT `/api/users/me`** — profile update (FR 3.1.5, 3.1.6). Email, role and account type cannot be changed (a student who changes the university email must verify it again).

```json
// request
{ "phone": "0559990000", "description": "Steel parts manufacturer." }
// 200 response
{ "user": { … }, "message": "Profile updated successfully." }
```

**PUT `/api/users/me/password`** `{ "currentPassword": "Fayidh123", "newPassword": "NewPass123" }`

**GET `/api/users/me/requests?status=pending`** — My Requests, each with the listing and seller; `contact` is filled only after acceptance (FR 3.3.6).
**PATCH `/api/users/me/requests/:id/cancel`** — only *pending* requests (`409` otherwise).

### M2 — Browse Listings and Listing Moderation

**GET `/api/listings`** — available listings from active organizations only (FR 3.3.1, 3.3.2). Query filters: `q` (name or description), `categoryId`, `type` (`sale` / `donation`), `condition`, `location`.

```text
GET /api/listings?q=chairs&type=sale
```

```json
[ { "id": "665f…", "name": "Office Chairs", "type": "sale", "price": 75, "quantity": 12, "condition": "Used – good",
    "location": "Dammam", "categoryId": "665e…", "images": ["/images/chairs.jpeg"], "status": "available",
    "owner": { "id": "665d…", "name": "Al Noor Factory", "orgType": "business", "status": "active" } } ]
```

**GET `/api/listings/:id`** — one listing (FR 3.3.3). `410 { "error": "This listing is no longer available." }` if it was removed, is out of stock, or the seller is suspended.

**GET `/api/admin/listings`** — every listing, including removed ones (FR 3.4.5). Filters: `q` (item or seller name), `type`, `status`.
**GET `/api/admin/listings/:id`** — details with the seller's contact (FR 3.4.6).
**PATCH `/api/admin/listings/:id/remove`** — removes an inappropriate listing (FR 3.4.7) → `{ "listing": { …, "status": "removed" }, "message": "Listing removed successfully." }`; `409` if already removed.


### M3 — Seller Listings

All routes need an **organization** token; sellers can only change their own listings (`403` otherwise).

**POST `/api/seller/listings`** (FR 3.2.1 – 3.2.4)

```json
// request — images are data URLs (JPG, PNG or WEBP, max 2 MB each, up to 5)
{ "name": "Projector", "categoryId": "665e…", "type": "sale", "price": 150, "quantity": 3,
  "condition": "Like new", "location": "Dammam", "description": "Epson projector, 3000 lumens.",
  "images": ["data:image/png;base64,iVBORw0…"] }
// 201 response
{ "listing": { "id": "6660…", "status": "available", … }, "message": "Listing created successfully." }
// 400 response
{ "error": "Please correct the highlighted fields.",
  "fields": { "price": "Please enter a valid price.", "images": "You can upload up to 5 images." } }
```

Rules: `price` is required only for `sale` (donations are saved with `price: null`); `quantity` must be a positive whole number; `condition` is one of `New`, `Like new`, `Used – good`, `Used – fair`; the category must exist.

**GET `/api/seller/listings`** — My Listings (FR 3.2.5). **GET `/api/seller/listings/:id`** — one of my listings.
**PUT `/api/seller/listings/:id`** — edit with the same body and rules (FR 3.2.6).
**DELETE `/api/seller/listings/:id`** — removes the listing (kept as `removed` so old requests still make sense) → `{ "message": "Listing removed successfully." }`.

### M4 — Requests

**POST `/api/requests`** — organization or student (FR 3.3.4, 3.3.5).

```json
// request — type is taken from the listing ("sale" → purchase, "donation" → donation)
{ "listingId": "665f…", "quantity": 2, "purpose": "For my graduation project in civil engineering." }
// 201 response
{ "request": { "id": "6661…", "type": "donation", "status": "pending", "quantity": 2, … },
  "message": "Your request has been submitted successfully." }
// 403 response (business organization asking for a donation)
{ "error": "Donation requests are available only to educational institutions and verified university students.",
  "code": "not-educational" }
```

Rules: quantity must be a whole number not above the stock; `purpose` is required for donations (10–500 characters); students must be verified; nobody can request their own listing; admins cannot send requests.

**GET `/api/seller/requests`** — requests for my listings, with the listing and the buyer (FR 3.2.7). **GET `/api/seller/requests/:id`** — one request.
**PATCH `/api/seller/requests/:id/accept`** — only *pending*; reduces the stock (the listing becomes `unavailable` at 0) and shares contact details (FR 3.2.8).

```json
// 200 response
{ "request": { "status": "accepted", "contact": { "email": "khalid@dtc.edu.sa", "phone": "0559871111" }, … },
  "message": "Request accepted successfully." }
// 409 response
{ "error": "This request is no longer pending." }
```

**PATCH `/api/seller/requests/:id/reject`** `{ "reason": "Reserved for another buyer." }` — the reason is optional (max 500 characters).

### M5 — Administration and Categories

Admin routes need an **admin** token (from `POST /api/auth/login` with `"portal": "admin"`).

**GET `/api/admin/stats`** → `{ "users": 6, "suspended": 1, "activeListings": 6, "removedListings": 1, "pendingRequests": 2 }`
**GET `/api/admin/users`** — filters `q` (name or email), `role`, `status` (FR 3.4.1). **GET `/api/admin/users/:id`** — account details with counts (FR 3.4.2).

**PATCH `/api/admin/users/:id/status`** — suspend or reactivate (FR 3.4.3, 3.4.4). A suspended user cannot log in, any open session stops working, and their listings are hidden from buyers.

```json
// request
{ "status": "suspended" }
// 200 response
{ "user": { "id": "665d…", "status": "suspended", … }, "message": "Account suspended." }
```

**GET `/api/admin/requests`** — all requests (dashboard activity).

**GET `/api/categories`** — public list. **POST / PUT `/api/categories[/:id]`** `{ "name": "Medical Supplies", "description": "…" }` — names must be unique in any letter case (`409`) (FR 3.4.8, 3.4.9).
**DELETE `/api/categories/:id`** — `409 { "error": "This category is used by listings and cannot be deleted.", "code": "in-use" }` when listings use it.


## Testing

- **API tests:** `npm test --prefix server` — 28 tests in `server/tests/` (one file per member) cover validation, permissions, error codes and the main flows. They start an in-memory MongoDB, so no Atlas account is needed.
- **Manual / Postman:** import the routes above; log in first and paste the token into the `Authorization` header.
- **Front end:** `npm run test`, `npm run lint`, `npm run build`.

## Deployment (Phase 6)

The live site runs as one Render web service (Express serves the API and the React build) with a MongoDB Atlas database, over HTTPS. Step-by-step instructions, the production settings, and the live testing checklist are in [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).
**Live website:** https://fayidh.onrender.com/

## Team Members

| Member | Role | Back-end part |
| --- | --- | --- |
| Sarah Al Suwaybi | M1 — Authentication and Profiles; integration | Server setup, auth, profiles, My Requests, front-end API connection |
| Lujain Albelaihed | M2 — Browse Listings | Browse, search, filters, listing details, admin listing moderation |
| Nora Alqahtani | M3 — Seller Listings; Documentation | Seller listing CRUD, images, validation |
| Deemah Alzuabi | M4 — Requests | Purchase / donation requests, accept / reject, stock |
| Deemah Alrashed | M5 — Administration | Admin dashboard, users, categories, seed data |

## Repository

https://github.com/lluja1n/Phase4-Fayidh

## Demo Video

A short demonstration of the Fayidh website covering
guest, student, organization, and admin functionalities.

[Watch the Demo Video](https://drive.google.com/drive/folders/15-LN5sPS3OMYP5NFYysdqCiPGYVCXHNv?usp=share_link)