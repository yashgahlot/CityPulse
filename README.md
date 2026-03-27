# Municipal Service Request & Operations Management System

Full-stack municipal workflow simulator built with:

- `Next.js` + `Tailwind CSS` for the public portal and role-based dashboards
- `Node.js` + `Express` for the REST API and workflow engine
- `PostgreSQL` for the relational data model, routing metadata, comments, notifications, and audit logs

## What’s Included

- JWT-based authentication with role-aware access for `citizen`, `staff`, and `admin`
- Public-facing submission + tracking flow
- Rule-based request routing from category to department
- Request lifecycle support: `submitted -> assigned -> in_progress -> resolved -> closed`
- Staff dashboard for queue management, notes, and status updates
- Admin dashboard with bar, line, and pie visualizations
- Audit logging for request creation, reassignment, comments, and status changes
- Indexed relational schema with seeded demo departments, users, categories, notifications, and requests
- Search and filtering in request workspaces
- Optional latitude/longitude capture and image uploads

## Workspace Structure

```text
.
├── apps
│   ├── api        # Express API (MVC-ish controllers/services/repositories)
│   └── web        # Next.js App Router frontend
├── database
│   ├── schema.sql # Core schema, constraints, triggers, indexes
│   └── seed.sql   # Demo roles, users, categories, requests, notifications
├── docker-compose.yml
└── README.md
```

## Database Design

Core tables:

- `roles`
- `departments`
- `users`
- `service_categories`
- `requests`
- `request_comments`
- `audit_logs`
- `notifications`

Highlights:

- Foreign keys connect requests to citizens, departments, assignees, and categories
- `request_code`, `status`, and `department_id` are indexed
- `updated_at` triggers keep mutable tables current
- Coordinate pairs are constrained so lat/long are stored together
- Category records define the default routing department and SLA hours

## Demo Credentials

All seeded demo accounts use password `Password123!`

- `admin@harborview.gov`
- `pw.staff@harborview.gov`
- `citizen@harborview.gov`

## Key API Routes

Authentication:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

Public:

- `GET /api/public/catalog`
- `GET /api/public/requests/:requestCode`

Requests:

- `GET /api/requests`
- `GET /api/requests/:id`
- `POST /api/requests`
- `PATCH /api/requests/:id/status`
- `PATCH /api/requests/:id/assign`
- `POST /api/requests/:id/comments`

Admin:

- `GET /api/admin/analytics`
- `GET /api/admin/users`
- `GET /api/admin/departments`

Notifications:

- `GET /api/notifications`
- `PATCH /api/notifications/:id/read`

## Local Setup

### 1. Start PostgreSQL

```bash
docker compose up -d
```

This provisions Postgres and automatically runs:

- [`database/schema.sql`](/Users/yash_gahlot/Documents/MOMS/database/schema.sql)
- [`database/seed.sql`](/Users/yash_gahlot/Documents/MOMS/database/seed.sql)

### 2. Configure environment files

Copy these examples:

- [`apps/api/.env.example`](/Users/yash_gahlot/Documents/MOMS/apps/api/.env.example)
- [`apps/web/.env.local.example`](/Users/yash_gahlot/Documents/MOMS/apps/web/.env.local.example)

### 3. Install dependencies

```bash
npm install
```

### 4. Run the API

```bash
npm run dev:api
```

API default URL: `http://localhost:4000`

### 5. Run the frontend

```bash
npm run dev:web
```

Frontend default URL: `http://localhost:3000`

## Workflow Logic

Request creation follows this routing pattern:

1. Citizen submits a categorized request
2. Backend looks up the category’s default department and SLA
3. Backend inserts the request and assigns a generated `request_code`
4. Routing logic selects the least-busy active staff member in that department
5. Assignment, audit log, and notifications are created in the same workflow

Status transitions are intentionally constrained:

- `submitted -> assigned`
- `assigned -> in_progress | resolved`
- `in_progress -> resolved`
- `resolved -> closed | in_progress`

## Deployment Notes

- Frontend is structured for `Vercel`
- API is structured for `Railway`, `Render`, or another Node host
- PostgreSQL can be swapped to any managed provider by updating `DATABASE_URL`

## Current Verification Status

The repo has been scaffolded end-to-end, but package installation and runtime validation were not completed in this session because dependencies are not installed in the workspace yet.
