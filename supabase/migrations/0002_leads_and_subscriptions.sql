-- OmegaX Migration 0002: Leads, Student Profile Details & Manual Subscriptions
-- Designed for Supabase Free Tier (₹0/month — manual UPI + WhatsApp workflow)

-- ============================================================================
-- 1. EXTEND student_profiles WITH FIELDS COLLECTED ON ONBOARDING FORM
-- ============================================================================
alter table public.student_profiles
  add column if not exists board text not null default 'CBSE',
  add column if not exists father_name text not null default '',
  add column if not exists address text not null default '';

-- ============================================================================
-- 2. ENUM TYPES
-- ============================================================================
do $$ begin
  create type public.lead_status as enum ('new', 'contacted', 'converted', 'archived');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.subscription_status as enum ('trial', 'active', 'expired', 'cancelled');
exception when duplicate_object then null; end $$;

-- ============================================================================
-- 3. clarity_requests (Free Career Clarity Session & Discovery Week Leads)
-- ============================================================================
create table if not exists public.clarity_requests (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  class_level integer not null check (class_level between 8 and 12),
  board text not null check (board in ('CBSE', 'BSEB', 'ICSE', 'Other State Board')),
  mobile text not null,
  father_name text not null,
  address text not null,
  selected_plan text,
  status public.lead_status not null default 'new',
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_clarity_requests_status_created
  on public.clarity_requests(status, created_at desc);
create index if not exists idx_clarity_requests_mobile
  on public.clarity_requests(mobile, created_at desc);

alter table public.clarity_requests enable row level security;

-- Only Core Admin can read/update/delete leads.
-- Public inserts go through POST /api/leads (server-side validation + service role).
create policy "clarity_requests_admin_all" on public.clarity_requests
  for all using (public.is_admin()) with check (public.is_admin());

-- ============================================================================
-- 4. subscriptions (Manual UPI Payment Tracking for ₹599 / ₹1499 / ₹2499 Plans)
-- ============================================================================
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.student_profiles(id) on delete cascade,
  plan_name text not null,
  amount_inr integer not null check (amount_inr >= 0),
  start_date date not null default current_date,
  end_date date not null,
  status public.subscription_status not null default 'trial',
  upi_ref text,
  created_at timestamptz not null default now(),
  check (end_date >= start_date)
);

create index if not exists idx_subscriptions_student_status
  on public.subscriptions(student_id, status);

alter table public.subscriptions enable row level security;

create policy "subscriptions_select_own_or_admin" on public.subscriptions
  for select using (
    student_id = public.current_student_id()
    or public.is_admin()
  );

create policy "subscriptions_admin_all" on public.subscriptions
  for all using (public.is_admin()) with check (public.is_admin());
