# OmegaX Backend

Express/PostgreSQL backend for the OmegaX mentorship platform, implemented from `OMEGAX_BACKEND_INSTRUCTIONS.md` and the backend architecture diagram.

## Stack

- Node.js + Express
- PostgreSQL via `pg`
- JWT authentication
- Helmet, CORS, and rate limiting
- Zod request validation

## Setup

```bash
npm install
Copy-Item .env.example .env
npm run migrate
npm start
```

The migration expects `DATABASE_URL` to point at a running PostgreSQL database.

## Key Endpoints

- `GET /health`
- `POST /auth/register`
- `POST /auth/login`
- `POST /students/discovery-week`
- `GET /students/profile`
- `PUT /students/profile`
- `GET /students/tasks`
- `POST /students/tasks/:taskId/submit`
- `GET /students/progress`
- `POST /mentors/profile`
- `GET /mentors/students`
- `GET /mentors/students/:studentId/overview`
- `POST /mentors/tasks/:studentId/assign`
- `POST /mentors/tasks/:taskId/feedback`
- `GET /sessions/mentor-availability`
- `POST /sessions/book`
- `PUT /sessions/:sessionId/reschedule`
- `POST /sessions/:sessionId/cancel`
- `GET /sessions/:sessionId/details`
- `GET /payments/plans`
- `POST /payments/create-order`
- `POST /payments/verify`
- `GET /payments/history`
- `GET /admin/dashboard`
- `GET /admin/students`
- `GET /admin/mentors`
- `POST /admin/mentors/:mentorId/verify`
- `GET /admin/payments`

Protected routes require:

```http
Authorization: Bearer <jwt>
```

## External Services

Razorpay and video-session integrations are wrapped in service modules. Without real keys, the backend returns deterministic development-safe placeholders so the core API can still be exercised locally.
