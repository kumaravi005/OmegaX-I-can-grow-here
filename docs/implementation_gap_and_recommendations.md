# OmegaX Implementation Status & Next Steps (₹0/month Stack)

Last updated after cohorts/tracks (`0005_cohorts_and_tracks.sql`), multi-subject mentor isolation (`0006_subject_mentors.sql`), cohort mentor assignment, and real mentors section.

## 1. Completed in Code

### Core Architecture
- Clean separation: `src/frontend/` (UI components, client helpers), `src/backend/` (Supabase clients, auth/time/calendar/notification helpers), `src/app/` (Next.js 16 App Router pages & API routes), `src/proxy.ts` (session refresh + RBAC route protection).
- Auth model: **Mobile Number + Password** created/reset by **Core Admin only** (mapped internally to `<10-digit-mobile>@phone.omegax.local` with `email_confirm: true`).
- Fail-closed production guard: redirects to `/login?config=missing` (with visible setup notice) when Supabase env vars are missing in production; Preview Mode only runs in local development.

### Database (`supabase/`)
- `0001_init_schema.sql` — 5 enums, 13 core tables, RLS helpers/policies, `on_auth_user_created` trigger, `avatars` & private `submissions` (5 MB limit) buckets.
- `0002_leads_and_subscriptions.sql` — extends `student_profiles` (`board`, `father_name`, `address`), adds `clarity_requests` & manual UPI `subscriptions`.
- `0003_mentorship_hub.sql` — `mentor_notes` (private mentor/admin), `weekly_checkins`, `resources`.
- `0004_live_polish.sql` — `users.is_active`, `student_profiles.streak_days` / `last_active_at`, `student_tasks` extension request columns, and `supabase_realtime` publication for `messages` & `notifications`.
- `0005_cohorts_and_tracks.sql` — 7 `career_track` values, `board_focus`, `cohorts`, `cohort_members`, and mentor-moderated `cohort_messages` with Realtime.
- `0006_subject_mentors.sql` — `mentor_assignments.subject` for multi-subject teachers and strict per-mentor RLS on `student_tasks`, `submissions`, and `is_mentor_of_cohort()`.
- `seed.sql` — idempotent starter badges (`achievements`) and task templates (`tasks`).

### APIs (`src/app/api/`)
- **Admin**: `/api/admin/users` (`GET`/`POST` w/ rollback/`PATCH` password reset), `/api/admin/users/[id]` (`PATCH` profile & active/paused soft-ban), `/api/admin/assignments` (`POST` subject-wise assign/`DELETE` remove), `/api/admin/cohorts` (`POST` assign cohort mentor owner/`PATCH` switch student track), `/api/admin/subscriptions` (`POST`/`PATCH` status/expiry).
- **Cohorts**: `/api/cohorts/messages` (`POST` strict cohort owner/member check, `DELETE` cohort owner/admin moderation).
- **Leads**: `/api/leads` (`POST` public w/ 60s mobile cooldown, `GET`/`PATCH` admin).
- **Mentor**: `/api/mentor/tasks` (`POST` w/ notification), `/api/mentor/review` (`POST` +25 pts, level-up, auto-award badges, notification), `/api/mentor/sessions` (`POST` w/ auto `session_attendees` & notifications), `/api/mentor/attendance` (`POST`), `/api/mentor/extension` (`POST` approve/reject + deadline extension).
- **Student**: `/api/student/submissions` (`POST` w/ streak/activity update, badge check, mentor notification), `/api/student/extension` (`POST` persist + notify mentor).
- **Shared**: `/api/notifications` (`GET`/`PATCH`), `/api/messages/read` (`POST`), `/api/submissions/signed-url` (`GET` 10-min signed URL w/ role check), `/api/health` (`GET`), `/api/pwa-icon/[size]` (`GET`).

### Frontend Portals & Features
- **Landing page**: Yellow `#F8DE22` navbar w/ scrollspy & mobile dropdown, Discovery Week banner, minimal hero, editorial comparison table, 3-column ecosystem steps, interactive 4-week cycle visualizer, `#about`, mentors grid, 3-tier pricing (`₹599`/`₹1499`/`₹2499`) opening `ClaritySessionModal`, collapsible `#faq`, `#cta`, footer, privacy/terms, OG image, manifest, robots, sitemap, error/loading/404 boundaries.
- **Student Portal**: Live streak/points/level, countdown, submission modal w/ Canvas image compression, persisted extension request flow, Weekly Check-In card, built-in Jitsi video call (`/call/[sessionId]`), Calendar/List sessions w/ Google Calendar & `.ics`, Realtime chat w/ read receipts & unread badge, Resource Library, auto-unlocked badges, real notification bell popover.
- **Mentor Portal**: 8-hour SLA Action Queue, pending extension request approve/decline panel, Review modal w/ signed-URL attachment preview, Weekly Check-Ins feed, Assign Task modal w/ templates, Private Notes modal (Escape/scroll-lock), Resource Library publisher, Session scheduler w/ overlap warning & student invite selector, preloaded Attendance toggles, Realtime chat w/ unread counts & read receipts.
- **Admin Portal**: Overview w/ SLA & unassigned alerts, Leads manager w/ 1-click convert, Manual UPI Plans tracker w/ status updates & expiring-soon indicator, Create Account, Users table w/ mobile cards, password reset & Active/Paused toggle, Assign/Reassign primary mentor, searchable & paginated Chat Audit log.

## 2. Still Required Outside Code (You Do This to Go Live)
1. Create a free **Supabase** project and disable public self-signup.
2. Run migrations `0001` → `0006` and optionally `seed.sql` via SQL Editor (see [SETUP.md](../supabase/SETUP.md)).
3. Add env vars (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, optional `NEXT_PUBLIC_SITE_URL`) in `.env.local` and Vercel.
4. Promote the first `core_admin` account via SQL.
5. Deploy to Vercel and set GitHub Actions secret `APP_HEALTH_URL` for `.github/workflows/keep-alive.yml`.

## 3. Optional Future Enhancements
- Split `src/app/page.tsx` into Server Components + small client islands for even faster Android 4G load.
- Student self-service session slot booking / reschedule requests.
- Automated overdue-task / SLA check cron (`pg_cron` or Vercel Cron).
- English / Hindi toggle.
- Paid upgrades (only when revenue justifies cost): automated SMS OTP, Razorpay checkout, WhatsApp Business API.
