# Supabase Free Setup Guide (OmegaX — ₹0/month)

## 1. Create a Free Supabase Project
1. Sign up at [supabase.com](https://supabase.com) and create a new project (Free plan).
2. In **Authentication → Providers → Email**, make sure **Enable Email provider** is ON and **Confirm email** is OFF (or ignored since Core Admin creates accounts with `email_confirm: true`).
3. In **Authentication → Sign In / Up**, turn **OFF** "Allow new users to sign up" so **only Core Admin** can create accounts.

## 2. Run the Database Migrations
1. Open **SQL Editor** in Supabase.
2. Paste and run `supabase/migrations/0001_init_schema.sql`.
   - Creates all 5 enums, 13 tables, helper functions, `on_auth_user_created` trigger, strict RLS policies, and the `avatars` + `submissions` storage buckets.
3. Then paste and run `supabase/migrations/0002_leads_and_subscriptions.sql`.
   - Extends `student_profiles` with `board`, `father_name`, and `address`.
   - Creates `clarity_requests` (lead capture from the Discovery Week form) and `subscriptions` (manual UPI plan tracking for ₹599 / ₹1499 / ₹2499).
4. Paste and run `supabase/migrations/0003_mentorship_hub.sql`.
   - Creates `mentor_notes` (private mentor/admin notes), `weekly_checkins` (student mood & study-hour logs), and `resources` (curated mentor library).
5. Paste and run `supabase/migrations/0004_live_polish.sql`.
   - Adds `users.is_active`, student `streak_days` / `last_active_at`, task extension request columns, and enables Supabase Realtime publication on `messages` & `notifications`.
6. Paste and run `supabase/migrations/0005_cohorts_and_tracks.sql`.
   - Adds the 7 `career_track` values (`board_excellence`, `engineering`, `medical`, `general_competition`, `commerce`, `defence`, `explorer`), `board_focus`, `cohorts`, `cohort_members`, and mentor-moderated `cohort_messages` with Realtime.
7. Paste and run `supabase/migrations/0006_subject_mentors.sql`.
   - Adds `subject` to `mentor_assignments` for multi-subject teachers (e.g. Maths, Science, English) and isolates `student_tasks`, `submissions`, and cohort moderation strictly per mentor.
8. Optionally run `supabase/seed.sql` to populate the 6 starter achievement badges and 3 starter task templates (safe & idempotent).

## 2b. Optional Free Keep-Alive (Prevents 7-Day Auto-Pause)
After deploying to Vercel, add a GitHub Actions secret:
- **Repo Settings → Secrets and variables → Actions → New repository secret**
- Name: `APP_HEALTH_URL`
- Value: `https://your-domain.vercel.app/api/health`
The workflow in `.github/workflows/keep-alive.yml` pings it every 3 days for ₹0.

## 3. Add Environment Variables
Copy `.env.example` to `.env.local` and fill in your project keys from **Project Settings → API**:
```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
```

## 4. Create the First Core Admin Account
1. In **Authentication → Users → Add user → Create new user**:
   - **Email**: `<10-digit-mobile>@phone.omegax.local` (for example: `9876543210@phone.omegax.local`)
   - **Password**: your strong admin password
   - Check **Auto Confirm User**
2. In **SQL Editor**, promote that user to `core_admin`:
```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"core_admin"}'::jsonb,
    raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || '{"phone":"9876543210","full_name":"Core Admin"}'::jsonb
where email = '9876543210@phone.omegax.local';

update public.users
set role = 'core_admin', phone = '9876543210'
where email = '9876543210@phone.omegax.local';
```
3. Now log in at `/login` with mobile number `9876543210` and your password!
4. From `/admin`, Core Admin can create Student and Mentor accounts (mobile number + password) directly via `POST /api/admin/users` with zero SMS/OTP cost.
