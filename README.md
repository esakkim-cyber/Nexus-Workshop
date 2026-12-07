# Nexus Workspace — Secure Enterprise Workspace

A production-quality, full-stack **MERN** application for managing tasks and teams in a secure,
role-aware workspace. Built as a complete, working system — every button, form and chart performs
its real operation against a live Express + MongoDB backend.

This phase focuses on four core capabilities: **Task Management**, **Dashboard & Analytics**,
**User Authentication**, and **Role-Based Access Control (RBAC)**. It also ships an **immersive
CSS-3D interface**, **Cloudinary-powered media management** (profile avatars and task attachments)
and a **Google Gemini AI assistant** built into the app shell.

> **Credentials & third-party services.** All API keys are shipped as **blank placeholders** in
> `server/.env` / `server/.env.example` (`CLOUDINARY_*`, `GEMINI_API_KEY`). Nothing is hardcoded.
> Media and AI endpoints degrade gracefully — they return **HTTP 503** until you fill the values in,
> so the rest of the app keeps working with zero configuration.

---

## Table of contents

- [Core features](#core-features)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Quick start](#quick-start)
- [Environment variables](#environment-variables)
- [Default test credentials](#default-test-credentials)
- [Available scripts](#available-scripts)
- [API documentation](#api-documentation)
- [Security model](#security-model)
- [Role-based access control matrix](#role-based-access-control-matrix)
- [How data is seeded](#how-data-is-seeded)
- [Troubleshooting](#troubleshooting)

---

## Core features

### 1. Task Management
- Create, view, update and delete tasks (full CRUD).
- Assign tasks to team members.
- Search by title; filter by status, priority, assignee and overdue; sort by
  newest, oldest, priority, due date or title; paginated results.
- Task statuses: `To Do`, `In Progress`, `Completed`.
- Task priorities: `Low`, `Medium`, `High`, `Critical`.
- Inline status updates, due-date awareness ("Due in 3 days", "Overdue by 2 days").

### 2. Dashboard & Analytics
- Summary cards: Total, Completed, In Progress, Pending (To Do), Overdue tasks, and
  **Total Team Members / Members** (administrators only).
- Recharts visualisations: doughnut (status distribution), bar (priority distribution) and
  area (14-day completion trend).
- Recent tasks list and quick actions.
- Data is fetched from live aggregation endpoints and refetched on every meaningful action.

### 2b. 3D Graphical Interface & Interactions
- Immersive **CSS-3D** scene on the auth pages (perspective, layered parallax, pointer-driven tilt).
- Glassmorphic design system with an ambient aurora background.
- Scroll-triggered reveals (`IntersectionObserver`), pointer-tilt cards, and hover/glare effects.
- Animated, GPU-composited only (transform/opacity) for smooth 60 fps rendering.
- **Graceful degradation**: an explicit `prefers-reduced-motion` path, coarse-pointer guard
  (touch devices don't tilt), and short-viewport guards that hide decorative 3D.

### 2c. Cloudinary Media Management
- Profile picture **upload, replace and delete** (streamed from memory — no temp files on disk).
- Task **file attachments** (images and documents) with per-task listing and removal.
- MIME-type and size validation on the server; attachments are referenced by document id and the
  Cloudinary public id never leaves the backend.
- Graceful **503** response when Cloudinary is not configured.

### 2d. Google Gemini AI Assistant
- A floating, accessible assistant panel available across the authenticated app shell.
- Grounded answers: each reply is supplied with a **role-scoped snapshot** of the caller's
  workspace (task counts by status, overdue count, completion rate).
- Structured **task-suggestion** endpoint (subtasks, effort estimate, risks, tags).
- Graceful **503** response when `GEMINI_API_KEY` is not configured.

### 3. User Authentication
- Register (new accounts are always created with the `Member` role — no self-admin).
- Login / logout with **JWT stored in an httpOnly cookie**.
- Session persistence: the app restores the session from the cookie on load.
- Protected routes, authenticated profile and password change.

### 4. Role-Based Access Control
- Two roles: **Admin** and **Member**.
- Authorisation is enforced on the **server** by `protect` + `authorize(...roles)` middleware for
  every protected route (401 unauthenticated, 403 forbidden).
- Members can only see/update the tasks assigned to or created by them.
- Members may update only their own task `status` and `description` and their own profile.
- Only administrators can create/delete tasks, change priority/assignment, manage the team, and
  change roles. Privilege escalation is blocked (role can never be self-assigned or self-removed).

---

## Tech stack

**Frontend**
- React 18 + Vite
- JavaScript (JSX)
- Tailwind CSS (dark mode via `class`)
- React Router DOM v6
- Axios
- Recharts
- Lucide React (icons)
- React Hot Toast (notifications)

**Backend**
- Node.js + Express 4
- MongoDB + Mongoose 8
- JSON Web Tokens (`jsonwebtoken`)
- bcrypt.js (password hashing)
- express-validator (input validation)
- cookie-parser
- Helmet (security headers)
- CORS
- express-rate-limit
- morgan (request logging)
- **Cloudinary** (`cloudinary`) + **Multer** (in-memory multipart uploads)
- **Google Gemini** (REST `generateContent` — used as the AI agent)

**Development**
- `mongodb-memory-server` — a zero-config, in-memory MongoDB used automatically when
  `MONGODB_URI` is not set (see [Troubleshooting](#troubleshooting)).

---

## Project structure

```
nexus-workspace/
├── package.json                 # Root orchestrator (concurrently)
├── .gitignore
├── README.md
├── client/                      # React (Vite) frontend
│   ├── index.html
│   ├── vite.config.js           # Dev server + /api proxy → backend
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── src/
│       ├── components/          # Reusable UI (cards, tables, modals, charts, AiAssistant, …)
│       ├── context/             # AuthContext, ThemeContext
│       ├── hooks/               # useAuth, useTheme, useDebounce, useReducedMotion, usePointerTilt
│       ├── layouts/             # DashboardLayout (sidebar + topbar shell)
│       ├── pages/               # Login, Register, Dashboard, Tasks, Team, Profile, Settings, 403, 404
│       ├── routes/              # AppRoutes + route guards
│       ├── services/            # Axios API client + per-domain services (auth, task, user, dashboard, ai)
│       ├── utils/               # constants, formatters
│       ├── App.jsx
│       ├── main.jsx
│       └── index.css            # Design system + CSS-3D utility layer
└── server/                      # Express + MongoDB backend
    ├── config/                  # db.js, cloudinary.js, gemini.js
    ├── controllers/             # auth, task, dashboard, user, ai
    ├── middleware/              # auth, error, validate, rateLimiter, security (CSRF/CORS), upload (multer)
    ├── models/                  # User, Task
    ├── routes/                  # auth, task, dashboard, user, ai
    ├── services/                # cloudinaryService, geminiService
    ├── utils/                   # ApiError, asyncHandler, queryUtils, taskSerializer, seedData, generateToken
    ├── seed.js                  # Standalone database seeder
    ├── server.js                # App entry point
    ├── .env                     # Local environment (git-ignored)
    └── .env.example             # Template for environment variables
```

---

## Prerequisites

- **Node.js 18+** and npm.
- **MongoDB** *optional* — the server falls back to an in-memory MongoDB automatically for local
  development, so **no database install is required to run this project**.

---

## Quick start

From the project root:

```bash
# 1. Install dependencies for root, server and client
npm run install:all

# 2. Create the server environment file (first run only)
copy server\.env.example server\.env      # Windows (PowerShell / cmd)
# cp server/.env.example server/.env       # macOS / Linux

# 3. (Optional) set a strong JWT_SECRET in server/.env

# 4. Run backend + frontend together
npm run dev
```

Then open **http://localhost:5173**.

- Frontend: http://localhost:5173
- Backend API: http://localhost:5001 (health check: `GET /api/health`)

The backend seeds a default administrator, a couple of members and 12 sample tasks on first launch
(idempotent — existing data is never overwritten).

You can also run the two sides separately:

```bash
npm run server   # backend only  (nodemon)
npm run client   # frontend only (vite)
```

---

## Environment variables

All server variables live in `server/.env` (see `server/.env.example`):

| Variable       | Default                                  | Description                                                                 |
|----------------|------------------------------------------|-----------------------------------------------------------------------------|
| `NODE_ENV`     | `development`                            | Environment mode.                                                           |
| `PORT`         | `5001`                                   | Backend HTTP port.                                                          |
| `CLIENT_URL`   | `http://localhost:5173`                  | Comma-separated trusted frontend origins (CORS + CSRF allow-list).          |
| `MONGODB_URI`  | *(empty)*                                | MongoDB connection string. **Leave empty to use the in-memory fallback.**   |
| `JWT_SECRET`   | *(placeholder)*                          | Secret used to sign JWTs. **Set a long random value** (required in prod).   |
| `JWT_EXPIRE`   | `7d`                                     | JWT / cookie lifetime.                                                      |
| `WORKSPACE_ID` | `default`                                | Single-workspace identifier (extensible to multi-tenant later).             |
| `MEMORY_DB_PATH` | `server/.mongo-data`                   | Optional custom directory for the in-memory MongoDB data files.             |
| `CLOUDINARY_CLOUD_NAME` | *(blank)*                      | Cloudinary cloud name. **Blank by default** — fill in to enable media.      |
| `CLOUDINARY_API_KEY` | *(blank)*                         | Cloudinary API key. **Blank by default.**                                   |
| `CLOUDINARY_API_SECRET` | *(blank)*                      | Cloudinary API secret. **Blank by default.**                                |
| `GEMINI_API_KEY` | *(blank)*                           | Google Gemini API key. **Blank by default** — fill in to enable the AI agent.|
| `GEMINI_MODEL` | `gemini-3.6-flash`                       | Gemini model used by the AI assistant.                                      |

> **No secrets are hardcoded.** The Cloudinary and Gemini keys ship as empty placeholders. Until
> they are filled in, the relevant endpoints reply `503` with a descriptive message and the rest of
> the application continues to work normally.

Generate a strong secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

The frontend talks to the backend via a Vite dev proxy (`/api` → `http://localhost:5001`), so it
needs no environment variables in development.

---

## Default test credentials

These accounts are created automatically by the seeder on first run.

| Role          | Email                        | Password       |
|---------------|------------------------------|----------------|
| Administrator | `admin@nexusworkspace.ai`    | `Admin@12345`  |
| Member        | `member@nexusworkspace.ai`   | `Member@12345` |
| Member        | `mia@nexusworkspace.ai`      | `Member@12345` |
| Member        | `liam@nexusworkspace.ai`     | `Member@12345` |

The login screen also includes one-click buttons to fill the administrator and member demo
credentials.

> These are development-only credentials. Change or remove them before any non-local deployment.

---

## Available scripts

Run from the **project root**:

| Script               | Description                                                   |
|----------------------|---------------------------------------------------------------|
| `npm run install:all`| Installs dependencies for root, server and client.            |
| `npm run dev`        | Runs backend (`nodemon`) and frontend (`vite`) concurrently.  |
| `npm run server`     | Runs the backend only.                                        |
| `npm run client`     | Runs the frontend only.                                       |
| `npm run seed`       | Re-runs the idempotent database seeder.                      |
| `npm run build`      | Builds the client for production (`client/dist`).            |

---

## API documentation

Base URL: `http://localhost:5001/api`

Authentication is cookie-based. On success, login/register set an httpOnly cookie named `token`.
A `Authorization: Bearer <token>` header is also accepted for API clients.

All responses follow a consistent envelope:

```jsonc
// success
{ "success": true, "message": "…", "data": { … } }
// error
{ "success": false, "message": "…", "errors": [{ "field": "email", "message": "…" }] }
```

### Auth — `/api/auth`

| Method | Endpoint    | Access        | Description                                       |
|--------|-------------|---------------|---------------------------------------------------|
| POST   | `/register` | Public        | Create an account (always `Member`).              |
| POST   | `/login`    | Public        | Authenticate and set the auth cookie.             |
| POST   | `/logout`   | Authenticated | Clear the auth cookie.                            |
| GET    | `/me`       | Authenticated | Return the current user.                          |

### Tasks — `/api/tasks`

| Method | Endpoint | Access        | Description                                             |
|--------|----------|---------------|---------------------------------------------------------|
| GET    | `/`      | Authenticated | List tasks (scoped by role). Supports query params below.|
| GET    | `/:id`   | Authenticated | Get a single task (ownership enforced for members).     |
| POST   | `/`      | **Admin**     | Create a task.                                          |
| PUT    | `/:id`   | Authenticated | Update a task (field-level permission per role).        |
| DELETE | `/:id`   | **Admin**     | Delete a task.                                          |
| POST   | `/:id/attachments` | Authenticated | Upload an attachment via Cloudinary (admin/assignee/creator). |
| DELETE | `/:id/attachments/:attachmentId` | Authenticated | Remove an attachment (admin/assignee/creator). |

**`GET /api/tasks` query parameters**

| Param        | Values                                          | Description                       |
|--------------|-------------------------------------------------|-----------------------------------|
| `search`     | string                                          | Partial, case-insensitive title match.|
| `status`     | `To Do` \| `In Progress` \| `Completed`         | Filter by status.                 |
| `priority`   | `Low` \| `Medium` \| `High` \| `Critical`       | Filter by priority.               |
| `assignedTo` | user id                                         | Filter by assignee.               |
| `overdue`    | `true`                                          | Only past-due, incomplete tasks.  |
| `dueFrom` / `dueTo` | ISO date                                 | Filter by a due-date range.       |
| `sort`       | `newest` \| `oldest` \| `priority` \| `dueDate` \| `title` | Result ordering.        |
| `page`       | number (default `1`)                            | Page number.                      |
| `limit`      | number (default `20`, max `100`)                | Items per page.                   |

### Dashboard — `/api/dashboard`

All endpoints require authentication and are scoped to the caller's visibility.
The `Team Members` counters in `/stats` are only returned to administrators.

| Method | Endpoint             | Description                                         |
|--------|----------------------|-----------------------------------------------------|
| GET    | `/stats`             | Summary counters for the dashboard cards.           |
| GET    | `/task-status`       | Task counts grouped by status (doughnut chart).     |
| GET    | `/task-priority`     | Task counts grouped by priority (bar chart).        |
| GET    | `/recent-tasks`      | Most recently updated tasks (`?limit=` optional).   |
| GET    | `/completion-trend`  | Completed-per-day trend (`?days=7..60`, default 14).|

### Users / Team — `/api/users`

| Method | Endpoint      | Access            | Description                                        |
|--------|---------------|-------------------|----------------------------------------------------|
| GET    | `/`           | **Admin**         | List all users (`?search=`, `?role=` optional).    |
| GET    | `/:id`        | Admin or self     | Get a user.                                        |
| PUT    | `/:id`        | Admin or self     | Update a user (field-level permission per role).   |
| PATCH  | `/:id/role`   | **Admin**         | Change a user's role (guards the last admin).      |
| POST   | `/:id/avatar` | Admin or self     | Upload/replace the profile photo (multipart `file`).|
| DELETE | `/:id/avatar` | Admin or self     | Remove the profile photo.                          |

**Update permissions**

- **Admin** may change any user's `fullName`, `email` and `isActive`.
- **Member** (self only) may change `fullName` and password
  (`currentPassword` + `newPassword`).
- `role` can **never** be changed through `PUT /users/:id` — only via the dedicated admin endpoint.
- `avatarUrl` / `avatarPublicId` are **never** client-writable — they can only be set through the
  dedicated avatar upload endpoint (which validates the image server-side).

### AI agent — `/api/ai`

Requires authentication. Returns **503** when `GEMINI_API_KEY` is not configured.

| Method | Endpoint            | Description                                                        |
|--------|---------------------|--------------------------------------------------------------------|
| POST   | `/assistant`        | Conversational reply, grounded in a role-scoped workspace snapshot.|
| POST   | `/task-suggestions` | Structured subtasks, effort estimate, risks and tags for a task.   |

```jsonc
// POST /api/ai/assistant            → { "message": "…", "history": [{ "role": "user", "text": "…" }] }
// POST /api/ai/task-suggestions     → { "title": "…", "description": "…", "priority": "High" }
```

### Health

| Method | Endpoint       | Description                        |
|--------|----------------|------------------------------------|
| GET    | `/api/health`  | Liveness probe; returns env + time.|

---

## Security model

- **Password hashing** — bcrypt with a per-user salt; the password field is `select: false`.
- **JWT in httpOnly cookies** — tokens are never exposed to JavaScript or stored in `localStorage`.
- **Input validation & sanitisation** — `express-validator` on every mutating route; regex
  escaping on search inputs.
- **Authorisation middleware** — `protect` (authentication) and `authorize(...roles)` (RBAC),
  plus resource-level ownership checks.
- **Privilege-escalation guards** — self-registration is forced to `Member`; `role` is not
  editable via the profile endpoint; the last administrator cannot be demoted; no self-demotion.
- **CORS** — strict allow-list from `CLIENT_URL`, credentials enabled.
- **Helmet** — hardened HTTP security headers.
- **Rate limiting** — a general API limiter plus a stricter limiter on auth endpoints.
- **CSRF protection** — mutating requests are checked against the `Origin`/`Referer` allow-list.
- **Centralised error handling** — normalises Mongoose/validator/multer errors; never leaks stack
  traces or secrets (stack traces are only attached outside production).
- **Media upload validation** — Multer enforces MIME type and size limits (5 MB images, 10 MB
  attachments) and keeps files in memory; the Cloudinary public id is never returned to clients.
- **Third-party keys** — Cloudinary and Gemini credentials are read from environment variables only
  and ship as blank placeholders; the AI key is sent via the `x-goog-api-key` header over HTTPS.
- **Secrets** — read from environment variables only; `.env` is git-ignored and `.env.example` ships
  placeholders.

---

## Role-based access control matrix

| Capability                                  | Admin | Member |
|---------------------------------------------|:-----:|:------:|
| View dashboard & analytics                   |  ✅   |  ✅    |
| View tasks (all vs. own)                     | All   | Own    |
| Create / delete tasks                        |  ✅   |  ❌    |
| Edit task title, description, status, priority, assignment, dates | ✅ | Limited |
| Update status & description of own tasks     |  ✅   |  ✅    |
| View the Team page (`/team`)                 |  ✅   |  ❌ (→ 403) |
| Change user roles                            |  ✅   |  ❌    |
| Activate / deactivate users                  |  ✅   |  ❌    |
| View / update own profile & password         |  ✅   |  ✅    |
| Upload / remove own profile photo            |  ✅   |  ✅    |
| Add / remove task attachments                |  ✅   | Own tasks |
| Use the AI assistant                         |  ✅   |  ✅    |

---

## How data is seeded

In development the server calls `ensureSeedData()` on startup:

1. Creates the default administrator if no admin exists.
2. Creates the default members if they don't already exist.
3. Creates 12 sample tasks (with varied statuses, priorities, assignees and due dates) if the
   workspace has no tasks.

Seeding is **idempotent** — it only fills gaps and never overwrites existing data.

> Automatic seeding is **development-only**. When `NODE_ENV=production` the server never
> auto-creates accounts, so the demo credentials above are never created in production. Run
> `npm run seed` explicitly if you need to seed a production database.

---

## Troubleshooting

**"No MongoDB, but it still works?"**
If `MONGODB_URI` is empty, the server launches an in-memory MongoDB (`mongodb-memory-server`) and
persists its files under `server/.mongo-data`. Data survives restarts of the process. To use a real
MongoDB, set `MONGODB_URI` in `server/.env`.

**Port already in use (`EADDRINUSE`).**
Change `PORT` in `server/.env`, and/or update the proxy target in `client/vite.config.js` to match.

**`DBPathInUse` / lock-file error on the in-memory DB.**
Another instance of the server is already using `server/.mongo-data`. Stop the other instance, or
set `MEMORY_DB_PATH` to a different directory.

**401 on first load.**
Expected before signing in — the app probes `GET /api/auth/me` to restore the session.

**401/403 while logged in.**
Ensure the backend is running on the port the Vite proxy targets (`5001`) and that your
`CLIENT_URL` / browser origin match.

---

© Nexus Workspace — Secure Enterprise Workspace · v1.0
