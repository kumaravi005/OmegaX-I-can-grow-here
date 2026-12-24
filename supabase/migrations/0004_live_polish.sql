-- OmegaX Migration 0004: Live-Mode Polish
-- Adds streak/activity tracking, task extension workflow, user active flag,
-- and enables Supabase Realtime publication on messages & notifications.

-- ============================================================================
-- 1. USER ACTIVE FLAG (soft deactivate from Core Admin)
-- ============================================================================
alter table public.users
  add column if not exists is_active boolean not null default true;

-- ============================================================================
-- 2. STUDENT STREAK & LAST ACTIVE TRACKING
-- ============================================================================
alter table public.student_profiles
  add column if not exists streak_days integer not null default 0,
  add column if not exists last_active_at timestamptz not null default now();

-- ============================================================================
-- 3. TASK EXTENSION REQUEST WORKFLOW
-- ============================================================================
alter table public.student_tasks
  add column if not exists extension_status text not null default 'none'
    check (extension_status in ('none', 'pending', 'approved', 'rejected')),
  add column if not exists extension_reason text,
  add column if not exists extension_requested_at timestamptz;

-- ============================================================================
-- 4. SUPABASE REALTIME PUBLICATION (messages & notifications)
-- ============================================================================
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;

  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'notifications'
  ) then
    alter publication supabase_realtime add table public.notifications;
  end if;
end $$;
