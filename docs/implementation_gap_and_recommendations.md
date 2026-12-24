# OmegaX — Unimplemented Features & Recommendations

This document tracks:
1. Everything planned in `docs/layer_1..5` that is **not yet implemented**.
2. **Existing bugs / loose ends** in the current codebase.
3. **Suitable additions & improvements** recommended for OmegaX (small-town Indian students, classes 8–12).
4. **Decisions / inputs needed** before implementation.

---

## 1. Currently Not Implemented

### A. Backend & Database (`docs/layer_1`, `docs/layer_2`)
- **Supabase project setup & packages**: `@supabase/supabase-js` and `@supabase/ssr` are not installed; no `.env.local` or Supabase client helpers (`lib/supabase/client.ts`, `lib/supabase/server.ts`) exist.
- **Database enums (4)**:
  - `user_role` (`student`, `mentor`, `core_admin`)
  - `task_status` (`assigned`, `submitted`, `reviewed`, `overdue`)
  - `task_type` (`template`, `custom`)
  - `growth_level` (`Explorer`, `Learner`, `Builder`, `Challenger`, `Future Leader`, `OmegaX Elite`)
- **Database tables (13)**:
  - `users` (role mapping synced with Supabase Auth)
  - `student_profiles`
  - `mentors`
  - `mentor_assignments`
  - `tasks`
  - `student_tasks`
  - `submissions`
  - `sessions`
  - `session_attendees`
  - `messages`
  - `notifications`
  - `achievements`
  - `student_achievements`
- **Row-Level Security (RLS) policies**: Strict role-based policies for `student`, `mentor`, and `core_admin` across all tables.
- **Supabase Storage buckets**:
  - `avatars` (profile pictures)
  - `submissions` (private bucket for task uploads, max 5MB)
- **Supabase Realtime**: Live updates for notifications, chat messages, and task submission statuses.
- **Next.js API route handlers (`/api/*`)**: Server endpoints for cron jobs (overdue task checks, SLA alerts, session reminders) and privileged admin actions.

### B. Authentication & Routing (`docs/layer_1`, `docs/layer_3`)
- **Auth pages**: Registration, Login, and OTP verification UI (Email OTP / Phone OTP or Email + Password).
- **Session handling**: HttpOnly cookie management via `@supabase/ssr`.
- **Middleware / route guards**: Role-based middleware redirecting users to `/student`, `/mentor`, or `/admin` based on `user_role`.
- **Onboarding & Discovery Week flow**:
  - Multi-step registration form (Name, Class 8–12, School, City, Phone/Email, Referral Source).
  - Welcome wizard explaining the 7-day Discovery Week.
  - Incomplete profile gate (force completion on next login).

### C. UI Component System (`docs/layer_1`, `docs/layer_4`)
- **shadcn/ui setup**: Radix UI primitives, `components/ui/*`, `lib/utils.ts` (`cn` helper), and toast notifications.
- **Global components**: Pill status badges (`Pending`, `Reviewed`, `Overdue`), skeleton loaders, empty states, confirmation modals, responsive sidebar (desktop) and bottom nav (mobile).

### D. Dashboards & Core Features (`docs/layer_3`, `docs/layer_4`)
- **Student Dashboard (`/student`)**:
  - Welcome header with Growth Level badge and streak counter.
  - Monthly Focus highlight card.
  - Active Task card with live deadline countdown timer and **Submit** button.
  - Task Submission modal (reflection textarea, drag-and-drop file upload ≤ 5MB, validation, "Request Extension").
  - Upcoming Session card ("Join" button disabled until 10 mins before start).
  - Growth Timeline (past reviewed tasks + mentor feedback snippets).
- **Mentor Dashboard (`/mentor`)**:
  - Overview metrics (total students, pending reviews, upcoming sessions).
  - **Action Queue** highlighting submissions approaching the **8-hour review SLA**.
  - My Students grid with consistency score and last active date.
  - Student Detail View + Assign Task flow (template or custom, deadline picker).
  - Session creation & scheduling (1-on-1 / group, no overlapping sessions validation).
- **Admin Control Panel (`/admin`)**:
  - Alerts panel (mentors missing 8-hour SLA, inactive students).
  - User management tables (Students & Mentors).
  - Student-to-mentor assignment tool (assign Discovery Week students after 7 days).
  - Chat audit viewer (per PRD rule: admin can audit all chats).
- **Growth Tracking & Consistency System**:
  - Automatic Consistency Score updates on review / missed deadline.
  - Level-up threshold logic (`Explorer` → `OmegaX Elite`) and celebration UI.
  - Automatic Achievement Badge awarding.
- **In-Platform 1-on-1 Chat**:
  - Student ↔ Primary Mentor text-only chat (no image sharing per PRD).
  - Read receipts and Realtime delivery.
- **Notification System**:
  - In-app notifications for task assigned, submission reviewed, level-up, and SLA alerts.
  - Email / SMS reminders (welcome, 24hr & 1hr session reminders).

### E. Landing Page Wiring & Cleanup (Current Repo)
- **Buttons not wired**: All CTAs (`Join Discovery Week`, `Start Free Discovery Week`, `Explore the Ecosystem`, `Book Your Free Career Clarity Session`) have no links or click handlers.
- **Placeholder contact**: WhatsApp link in `src/app/page.tsx` uses `https://wa.me/910000000000` and `+91 XXXXX XXXXX`.
- **Dead footer links**: About / For You / Resources / Legal links point to non-existent `#...` anchors (no corresponding pages/sections).
- **Default metadata**: `src/app/layout.tsx` still has `title: "Create Next App"` and `description: "Generated by create next app"`.
- **Git / README cleanup**: An interactive git rebase onto `205d635` is still paused in progress, and `README.md` contains unresolved merge conflict markers (`<<<<<<< HEAD`, `=======`, `>>>>>>>`).

---

## 2. Recommended / Suitable Additions for OmegaX

These are **not** in the original 5 docs yet, but fit the product and target audience well:

1. **Form & Schema Validation (`zod` + `react-hook-form`)**
   - Essential for onboarding (class 8–12, phone/email validation), task assignment, submission uploads, and session scheduling.
2. **Payment Integration (Razorpay / UPI)**
   - The landing page sells a **3-Month Growth Pass (₹1499 / 3 months)**, which is missing from the DB schema and PRD. Adding `payments` / `subscriptions` tables plus Razorpay (supports UPI, popular in small towns) makes conversion real.
3. **Low-Bandwidth & Mobile-First Optimization**
   - Many students from small towns use mid/low-end Android phones on variable mobile data. Use `next/image` instead of raw `<img>` tags (e.g., mentor avatars), compress uploaded submission images client-side, and keep JS bundles lean.
4. **Parent-Friendly View / WhatsApp Updates**
   - Parents are key decision-makers for class 8–12 students in India (and the footer already mentions "Parents"). A lightweight weekly WhatsApp/email progress summary builds trust.
5. **Bilingual Support Readiness (English / Hindi)**
   - Even if launching in English first, keeping UI copy structured so Hindi (`next-intl` or simple dictionaries) can be added later is a big advantage for small-town adoption.
6. **PWA Support (Installable on Mobile)**
   - A lightweight web manifest + icons lets students install OmegaX on Android home screens for quick daily check-ins without building a native app.
7. **Component Refactoring of `src/app/page.tsx`**
   - `page.tsx` is currently ~900 lines in a single client component. Splitting it into `components/landing/*` (Navbar, Hero, ProblemSolution, Ecosystem, CycleTimeline, Mentors, Pricing, FinalCTA, Footer) keeps only interactive sections (`Navbar`, `CycleTimeline`) as `"use client"` and improves performance/SEO.
8. **Automated SLA & Overdue Cron Jobs**
   - Use Vercel Cron (or Supabase `pg_cron`) to automatically mark tasks `overdue`, deduct consistency points, and trigger 8-hour mentor SLA alerts.
9. **Database Migrations & Seed Script**
   - Put SQL schemas, RLS policies, and seed data (sample tasks templates, achievements, test mentor/student accounts) under `supabase/migrations/` and `supabase/seed.sql` so environments stay reproducible.
10. **SEO, Open Graph & Error Pages**
    - Add real title/description/OG tags in `layout.tsx`, plus `src/app/not-found.tsx`, `src/app/error.tsx`, and `src/app/loading.tsx`.
11. **Rate Limiting & Content Safety on Chat/Forms**
    - Protect OTP/registration endpoints from spam and add simple profanity/contact-info guards if desired for student safety.
12. **Analytics & Error Monitoring**
    - Lightweight analytics (e.g., Vercel Analytics or PostHog) for landing page → Discovery Week conversion, plus Sentry for runtime error tracking.

---

## 3. Confirmed MVP Stack (₹0 / month — Free Only)

- **Database / Auth / Storage / Realtime**: Supabase Free Tier
- **Auth Method**: **Mobile Number + Password** — accounts and passwords are created by **Core Admin only** (mapped internally to `<digits>@phone.omegax.local` with `email_confirm: true` via server-side Supabase Admin API so zero SMS/OTP/SMTP cost is needed)
- **Payments**: Manual UPI / WhatsApp confirmation for MVP (Razorpay deferred until recurring sales)
- **WhatsApp**: Free `wa.me` direct link (no paid WhatsApp Business API)
- **Email Sending**: Not needed for login/onboarding (optional later)
- **UI & Validation**: Open-source only (`zod`, `lucide-react`, Tailwind CSS, `next/image`)

---

## 4. Questions / Inputs Needed From You

Before building the next phase, please confirm:

1. **Auth method**: For MVP, do you want **Email + Password**, **Email OTP**, or **Phone OTP** (note: Phone OTP requires an SMS provider like Twilio/MSG91 in Supabase)?
2. **Supabase setup**: Do you already have a Supabase project created (and ready to share env var setup), or should we write the SQL migrations and client code locally first?
3. **Real details for landing page**:
   - Real **WhatsApp number** for the CTA?
   - Any real mentor names/bios/photos to replace the current 3 placeholder mentors?
   - Should we keep **₹1499 / 3 months** and add **Razorpay** payments later, or handle payments manually via WhatsApp/UPI for MVP?
4. **Git & README cleanup**: Should I resolve the conflict markers in `README.md` (and note the paused rebase) before continuing?
5. **Priority order**: What should we build next?
   - **Option A**: Clean up landing page (refactor components, fix metadata, wire CTA to `/onboarding` or waitlist, add `next/image`).
   - **Option B**: Start Phase 1 backend (Supabase client, SQL schema + RLS migration files, Auth pages + middleware).
   - **Option C**: Build UI shell for `/student`, `/mentor`, `/admin` with mock data first, then connect Supabase.
