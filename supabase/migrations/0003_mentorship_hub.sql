-- OmegaX Migration 0003: Full-Journey Mentorship Hub
-- Adds Private Mentor Notes, Weekly Student Check-ins, and Curated Resource Library

-- ============================================================================
-- 1. ENUM TYPES
-- ============================================================================
do $$ begin
  create type public.checkin_mood as enum ('confident', 'okay', 'stuck');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.resource_kind as enum ('video', 'article', 'pdf', 'roadmap');
exception when duplicate_object then null; end $$;

-- ============================================================================
-- 2. mentor_notes (Private: assigned mentor & core_admin ONLY — students blocked)
-- ============================================================================
create table if not exists public.mentor_notes (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.student_profiles(id) on delete cascade,
  mentor_id uuid not null references public.mentors(id) on delete cascade,
  note text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_mentor_notes_student
  on public.mentor_notes(student_id, created_at desc);

alter table public.mentor_notes enable row level security;

create policy "mentor_notes_mentor_admin_select" on public.mentor_notes
  for select using (
    public.is_admin()
    or (mentor_id = public.current_mentor_id() and public.is_mentor_of_student(student_id))
  );

create policy "mentor_notes_mentor_admin_insert" on public.mentor_notes
  for insert with check (
    public.is_admin()
    or (mentor_id = public.current_mentor_id() and public.is_mentor_of_student(student_id))
  );

create policy "mentor_notes_admin_delete" on public.mentor_notes
  for delete using (public.is_admin() or mentor_id = public.current_mentor_id());

-- ============================================================================
-- 3. weekly_checkins (Student logs mood, study hours & blocker each week)
-- ============================================================================
create table if not exists public.weekly_checkins (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.student_profiles(id) on delete cascade,
  mood public.checkin_mood not null default 'okay',
  hours_studied numeric(4,1) not null default 0 check (hours_studied >= 0 and hours_studied <= 100),
  note text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_weekly_checkins_student
  on public.weekly_checkins(student_id, created_at desc);

alter table public.weekly_checkins enable row level security;

create policy "weekly_checkins_select" on public.weekly_checkins
  for select using (
    student_id = public.current_student_id()
    or public.is_mentor_of_student(student_id)
    or public.is_admin()
  );

create policy "weekly_checkins_student_insert" on public.weekly_checkins
  for insert with check (
    student_id = public.current_student_id()
  );

-- ============================================================================
-- 4. resources (Curated videos, roadmaps, articles & PDFs shared by mentors)
-- ============================================================================
create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  created_by_mentor uuid references public.mentors(id) on delete set null,
  title text not null,
  description text not null default '',
  url text not null,
  kind public.resource_kind not null default 'article',
  category text not null default 'General',
  created_at timestamptz not null default now()
);

create index if not exists idx_resources_created
  on public.resources(created_at desc);

alter table public.resources enable row level security;

create policy "resources_select_authenticated" on public.resources
  for select using (auth.role() = 'authenticated');

create policy "resources_mentor_admin_insert" on public.resources
  for insert with check (
    public.is_admin()
    or (public.current_user_role() = 'mentor' and created_by_mentor = public.current_mentor_id())
  );

create policy "resources_mentor_admin_delete" on public.resources
  for delete using (
    public.is_admin() or created_by_mentor = public.current_mentor_id()
  );
