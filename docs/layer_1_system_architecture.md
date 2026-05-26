# LAYER 1 — System Architecture

## 1. Frontend Structure
- **Framework**: Next.js (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Component Library**: shadcn/ui (Radix UI primitives)
- **State Management**: React Context (for global UI state), Supabase hooks (for server state)
- **Routing**: Server-side and Client-side routing via Next.js App Router. Role-based route guards (`/student`, `/mentor`, `/admin`).

## 2. Backend Structure
- **BaaS Platform**: Supabase (Provides PostgreSQL, Auth, Realtime, Storage)
- **API Layer**: Direct database interaction via Supabase Client (Row-Level Security ensures safety) and Next.js Route Handlers (`/api/`) for complex business logic (e.g., cron jobs, admin tasks).
- **Architecture Type**: Monolithic frontend with BaaS backend.

## 3. Auth Flow
- **Provider**: Supabase GoTrue Auth
- **Method**: Email OTP (Passwordless) or Email/Password for initial MVP.
- **Workflow**:
  1. User enters phone/email on Landing Page.
  2. Receives OTP via Supabase Auth.
  3. Validates OTP and sets session token in secure HttpOnly cookie (handled via `@supabase/ssr`).
  4. Middleware intercepts requests to check user role and redirect to the appropriate dashboard.

## 4. Database Architecture
- **Type**: Relational SQL (PostgreSQL)
- **Security**: Strict Row-Level Security (RLS) policies.
  - *Example*: Students can only read tasks assigned to them; Mentors can only read/update their assigned students' data.

## 5. Realtime Systems
- **System**: Supabase Realtime (Postgres Changes & Broadcast)
- **Use Cases**:
  - Live notifications (task assigned, review completed).
  - In-platform chat messages between Mentor and Student.
  - Realtime status updates for task submissions.

## 6. Storage Systems
- **System**: Supabase Storage
- **Buckets**:
  - `avatars`: Public/Private bucket for user profile pictures.
  - `submissions`: Private bucket for student task uploads (images, PDFs, documents). Mentors and the specific student have read access.
