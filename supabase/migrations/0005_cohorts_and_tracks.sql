-- OmegaX Migration 0005: Career Tracks, Board Focus & Smart Cohort Groups
-- Designed for Supabase Free Tier (₹0/month — mentor-moderated cohort chat)

-- ============================================================================
-- 1. ENUM TYPE: career_track (7 core tracks)
-- ============================================================================
do $$ begin
  create type public.career_track as enum (
    'board_excellence',
    'engineering',
    'medical',
    'general_competition',
    'commerce',
    'defence',
    'explorer'
  );
exception when duplicate_object then null; end $$;

-- ============================================================================
-- 2. EXTEND student_profiles & clarity_requests
-- ============================================================================
alter table public.student_profiles
  add column if not exists career_track public.career_track not null default 'explorer',
  add column if not exists board_focus boolean not null default false;

alter table public.clarity_requests
  add column if not exists career_track public.career_track not null default 'explorer',
  add column if not exists board_focus boolean not null default false;

-- ============================================================================
-- 3. cohorts (grouped by Class Band + Career Track, split by board for Boards)
-- ============================================================================
create table if not exists public.cohorts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  career_track public.career_track not null,
  class_band text not null check (class_band in ('8-9', '10', '11-12', '12')),
  board_scope text,
  mentor_id uuid references public.mentors(id) on delete set null,
  max_size integer not null default 12 check (max_size between 2 and 100),
  created_at timestamptz not null default now()
);

create index if not exists idx_cohorts_track_band
  on public.cohorts(career_track, class_band);

-- ============================================================================
-- 4. cohort_members (student membership inside a cohort)
-- ============================================================================
create table if not exists public.cohort_members (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts(id) on delete cascade,
  student_id uuid not null references public.student_profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  unique (cohort_id, student_id)
);

create index if not exists idx_cohort_members_cohort on public.cohort_members(cohort_id);
create index if not exists idx_cohort_members_student on public.cohort_members(student_id);

-- ============================================================================
-- 5. cohort_messages (mentor-moderated text-only group chat; NO student DMs)
-- ============================================================================
create table if not exists public.cohort_messages (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts(id) on delete cascade,
  sender_id uuid not null references public.users(id) on delete cascade,
  sender_name text not null,
  sender_role public.user_role not null,
  content text not null check (char_length(content) between 1 and 1500),
  sent_at timestamptz not null default now()
);

create index if not exists idx_cohort_messages_cohort_sent
  on public.cohort_messages(cohort_id, sent_at desc);

-- ============================================================================
-- 6. HELPER FUNCTIONS FOR RLS
-- ============================================================================
create or replace function public.is_member_of_cohort(p_cohort_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.cohort_members cm
    where cm.cohort_id = p_cohort_id
      and cm.student_id = public.current_student_id()
  );
$$;

create or replace function public.is_mentor_of_cohort(p_cohort_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.cohorts c
    where c.id = p_cohort_id
      and c.mentor_id = public.current_mentor_id()
  )
  or exists (
    select 1
    from public.cohort_members cm
    where cm.cohort_id = p_cohort_id
      and public.is_mentor_of_student(cm.student_id)
  );
$$;

-- ============================================================================
-- 7. ROW-LEVEL SECURITY (RLS)
-- ============================================================================
alter table public.cohorts enable row level security;
alter table public.cohort_members enable row level security;
alter table public.cohort_messages enable row level security;

-- cohorts
create policy "cohorts_select_authorized" on public.cohorts
  for select using (
    public.is_admin()
    or public.is_mentor_of_cohort(id)
    or public.is_member_of_cohort(id)
  );

create policy "cohorts_admin_all" on public.cohorts
  for all using (public.is_admin()) with check (public.is_admin());

-- cohort_members (peers in the same cohort can see names/streaks via API or safe view)
create policy "cohort_members_select_authorized" on public.cohort_members
  for select using (
    public.is_admin()
    or public.is_mentor_of_cohort(cohort_id)
    or public.is_member_of_cohort(cohort_id)
  );

create policy "cohort_members_admin_all" on public.cohort_members
  for all using (public.is_admin()) with check (public.is_admin());

-- cohort_messages (members, assigned mentor, admin can read & post; mentor/admin can delete)
create policy "cohort_messages_select_authorized" on public.cohort_messages
  for select using (
    public.is_admin()
    or public.is_mentor_of_cohort(cohort_id)
    or public.is_member_of_cohort(cohort_id)
  );

create policy "cohort_messages_insert_authorized" on public.cohort_messages
  for insert with check (
    sender_id = auth.uid()
    and (
      public.is_admin()
      or public.is_mentor_of_cohort(cohort_id)
      or public.is_member_of_cohort(cohort_id)
    )
  );

create policy "cohort_messages_moderate_delete" on public.cohort_messages
  for delete using (
    public.is_admin()
    or public.is_mentor_of_cohort(cohort_id)
  );

-- ============================================================================
-- 8. REALTIME PUBLICATION FOR cohort_messages
-- ============================================================================
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'cohort_messages'
  ) then
    alter publication supabase_realtime add table public.cohort_messages;
  end if;
end $$;
