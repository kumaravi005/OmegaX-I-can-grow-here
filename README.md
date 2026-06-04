# OmegaX

OmegaX is a mentorship and future-readiness platform for students from small towns. The product combines a public landing page, role-based student/mentor/admin workflows, task accountability, session scheduling, payments, and progress tracking.

This repository contains the frontend application, backend API, and planning documents for the OmegaX ecosystem.

## Project Structure

```text
ox/
  frontend/   Next.js landing page and future app UI
  backend/    Express/PostgreSQL API server
  docs/       Product, architecture, database, UI/UX, and execution docs
```

## Tech Stack

Frontend:

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4

Backend:

- Node.js + Express
- PostgreSQL
- JWT authentication
- Zod validation
- Helmet, CORS, and rate limiting

Planned integrations:

- Razorpay for payments
- Whereby or Daily for video sessions
- SendGrid/Twilio for notifications
- Redis for caching and rate-sensitive workflows
- S3/GCS or Supabase Storage for file uploads

## Getting Started

Install and run the frontend:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`.

Install and run the backend:

```bash
cd backend
npm install
Copy-Item .env.example .env
npm run migrate
npm start
```

The backend migration requires a configured PostgreSQL `DATABASE_URL` in `backend/.env`.

## Backend API

The backend exposes the core API groups described in the backend implementation guide:

- `GET /health`
- `/auth` for registration, login, logout, and planned Google OAuth
- `/students` for discovery week, profiles, tasks, submissions, and progress
- `/mentors` for mentor profiles, assigned students, task assignment, and feedback
- `/sessions` for availability, booking, rescheduling, cancellation, and details
- `/payments` for plans, payment orders, verification, and payment history
- `/admin` for metrics, students, mentor verification, and payment analytics

Protected routes require:

```http
Authorization: Bearer <jwt>
```

See [backend/README.md](backend/README.md) for backend-specific details.

## Documentation

Core planning documents live in `docs/`:

- [System Architecture](docs/layer_1_system_architecture.md)
- [Database Schema](docs/layer_2_database_schema.md)
- [Detailed PRD](docs/layer_3_detailed_prd.md)
- [UI/UX Specs](docs/layer_4_ui_ux_specs.md)
- [Execution Plan](docs/layer_5_execution_plan.md)

Backend-specific architecture and implementation notes live in `backend/`:

- [Backend Instructions](backend/OMEGAX_BACKEND_INSTRUCTIONS.md)
- [Backend Architecture Diagram](backend/omegax_backend_architecture.svg)

## Current Status

- Frontend landing page is implemented in `frontend/src/app/page.tsx`.
- Backend API scaffold is implemented with route/controller/service layers.
- PostgreSQL migration is available at `backend/migrations/001_init.sql`.
- Payment and video providers currently use development-safe placeholders until real API keys are configured.

## Development Notes

- Keep frontend-only code inside `frontend/`.
- Keep backend API code inside `backend/`.
- Keep product and architecture references inside `docs/`.
- Do not commit real `.env` files or secrets.
