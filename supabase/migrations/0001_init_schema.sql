-- OmegaX Database Schema & RLS Policies (Phase 1)
-- Designed for Supabase Free Tier (PostgreSQL + Auth + RLS + Storage + Realtime)
-- Auth model: Mobile Number + Password (accounts & passwords created by Core Admin only)

create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. ENUM TYPES
-- ============================================================================
do $$ begin
  create type public.user_role as enum ('student', 'mentor', 'core_admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.task_status as enum ('assigned', 'submitted', 'reviewed', 'overdue');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.task_type as enum ('template', 'custom');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.growth_level as enum (
    'Explorer',
    'Learner',
    'Builder',
    'Challenger',
    'Future Leader',
    'OmegaX Elite'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.session_type as enum ('1on1', 'group', 'global');
exception when duplicate_object then null; end $$;

-- ============================================================================
-- 2. CORE TABLES
-- ============================================================================

-- 1. users (mirrors auth.users; role & phone stored here)
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  phone text unique not null,
  role public.user_role not null default 'student',
  created_at timestamptz not null default now()
);

-- 2. student_profiles
create table if not exists public.student_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  full_name text not null,
  class_level integer not null check (class_level between 8 and 12),
  school_name text not null default '',
  city text not null default '',
  referral_source text,
  growth_level public.growth_level not null default 'Explorer',
  consistency_score integer not null default 0,
  avatar_url text,
  created_at timestamptz not null default now()
);

-- 3. mentors
create table if not exists public.mentors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  full_name text not null,
  bio text not null default '',
  expertise text[] not null default '{}',
  avatar_url text,
  created_at timestamptz not null default now()
);

-- 4. mentor_assignments
create table if not exists public.mentor_assignments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.student_profiles(id) on delete cascade,
  mentor_id uuid not null references public.mentors(id) on delete cascade,
  is_primary boolean not null default true,
  created_at timestamptz not null default now(),
  unique (student_id, mentor_id)
);

-- 5. tasks
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  category text not null default 'general',
  task_type public.task_type not null default 'custom',
  created_by_mentor uuid references public.mentors(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 6. student_tasks
create table if not exists public.student_tasks (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  student_id uuid not null references public.student_profiles(id) on delete cascade,
  assigned_by uuid references public.mentors(id) on delete set null,
  status public.task_status not null default 'assigned',
  deadline timestamptz not null,
  assigned_at timestamptz not null default now()
);

-- 7. submissions
create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  student_task_id uuid not null unique references public.student_tasks(id) on delete cascade,
  student_id uuid not null references public.student_profiles(id) on delete cascade,
  content text not null,
  attachment_url text,
  submitted_at timestamptz not null default now(),
  mentor_feedback text,
  reviewed_at timestamptz
);

-- 8. sessions
create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  mentor_id uuid not null references public.mentors(id) on delete cascade,
  title text not null,
  description text not null default '',
  session_type public.session_type not null default '1on1',
  meeting_link text not null,
  scheduled_at timestamptz not null
);

-- 9. session_attendees
create table if not exists public.session_attendees (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions(id) on delete cascade,
  student_id uuid not null references public.student_profiles(id) on delete cascade,
  attended boolean not null default false,
  unique (session_id, student_id)
);

-- 10. messages (text-only 1-on-1 chat)
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.users(id) on delete cascade,
  receiver_id uuid not null references public.users(id) on delete cascade,
  content text not null,
  sent_at timestamptz not null default now(),
  read_at timestamptz
);

-- 11. notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  type text not null,
  title text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- 12. achievements
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  title text not null unique,
  icon_url text,
  description text not null default ''
);

-- 13. student_achievements
create table if not exists public.student_achievements (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.student_profiles(id) on delete cascade,
  achievement_id uuid not null references public.achievements(id) on delete cascade,
  awarded_at timestamptz not null default now(),
  unique (student_id, achievement_id)
);

-- Helpful indexes
create index if not exists idx_mentor_assignments_student on public.mentor_assignments(student_id);
create index if not exists idx_mentor_assignments_mentor on public.mentor_assignments(mentor_id);
create index if not exists idx_student_tasks_student on public.student_tasks(student_id);
create index if not exists idx_student_tasks_status on public.student_tasks(status);
create index if not exists idx_submissions_student on public.submissions(student_id);
create index if not exists idx_messages_pair on public.messages(sender_id, receiver_id, sent_at desc);
create index if not exists idx_notifications_user on public.notifications(user_id, is_read, created_at desc);

-- ============================================================================
-- 3. HELPER FUNCTIONS (SECURITY DEFINER to avoid recursive RLS)
-- ============================================================================

create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.users where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_user_role() = 'core_admin', false);
$$;

create or replace function public.current_mentor_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from public.mentors where user_id = auth.uid();
$$;

create or replace function public.current_student_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from public.student_profiles where user_id = auth.uid();
$$;

create or replace function public.is_mentor_of_student(p_student_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.mentor_assignments ma
    join public.mentors m on m.id = ma.mentor_id
    where ma.student_id = p_student_id
      and m.user_id = auth.uid()
  );
$$;

create or replace function public.is_assigned_chat_partner(p_other_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.mentor_assignments ma
    join public.student_profiles sp on sp.id = ma.student_id
    join public.mentors m on m.id = ma.mentor_id
    where (sp.user_id = auth.uid() and m.user_id = p_other_user_id)
       or (m.user_id = auth.uid() and sp.user_id = p_other_user_id)
  );
$$;

-- Sync newly created auth.users rows into public.users automatically
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role public.user_role := 'student';
  v_phone text;
begin
  if new.raw_app_meta_data ? 'role' then
    v_role := (new.raw_app_meta_data ->> 'role')::public.user_role;
  end if;

  v_phone := coalesce(
    nullif(new.phone, ''),
    nullif(new.raw_user_meta_data ->> 'phone', ''),
    split_part(coalesce(new.email, new.id::text), '@', 1)
  );

  insert into public.users (id, email, phone, role)
  values (new.id, new.email, v_phone, v_role)
  on conflict (id) do update
    set email = excluded.email,
        phone = excluded.phone,
        role = excluded.role;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

-- ============================================================================
-- 4. ROW-LEVEL SECURITY (RLS)
-- ============================================================================

alter table public.users enable row level security;
alter table public.student_profiles enable row level security;
alter table public.mentors enable row level security;
alter table public.mentor_assignments enable row level security;
alter table public.tasks enable row level security;
alter table public.student_tasks enable row level security;
alter table public.submissions enable row level security;
alter table public.sessions enable row level security;
alter table public.session_attendees enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;
alter table public.achievements enable row level security;
alter table public.student_achievements enable row level security;

-- users
create policy "users_select_own_or_admin" on public.users
  for select using (id = auth.uid() or public.is_admin());
create policy "users_admin_all" on public.users
  for all using (public.is_admin()) with check (public.is_admin());

-- student_profiles
create policy "student_profiles_select" on public.student_profiles
  for select using (
    user_id = auth.uid()
    or public.is_mentor_of_student(id)
    or public.is_admin()
  );
create policy "student_profiles_admin_all" on public.student_profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- mentors
create policy "mentors_select_authenticated" on public.mentors
  for select using (auth.role() = 'authenticated');
create policy "mentors_admin_all" on public.mentors
  for all using (public.is_admin()) with check (public.is_admin());

-- mentor_assignments
create policy "mentor_assignments_select" on public.mentor_assignments
  for select using (
    student_id = public.current_student_id()
    or mentor_id = public.current_mentor_id()
    or public.is_admin()
  );
create policy "mentor_assignments_admin_all" on public.mentor_assignments
  for all using (public.is_admin()) with check (public.is_admin());

-- tasks
create policy "tasks_select" on public.tasks
  for select using (
    public.is_admin()
    or created_by_mentor = public.current_mentor_id()
    or task_type = 'template'
    or exists (
      select 1 from public.student_tasks st
      where st.task_id = tasks.id and st.student_id = public.current_student_id()
    )
  );
create policy "tasks_mentor_insert" on public.tasks
  for insert with check (
    public.is_admin()
    or (public.current_user_role() = 'mentor' and created_by_mentor = public.current_mentor_id())
  );
create policy "tasks_mentor_update_own" on public.tasks
  for update using (
    public.is_admin() or created_by_mentor = public.current_mentor_id()
  );
create policy "tasks_admin_delete" on public.tasks
  for delete using (public.is_admin());

-- student_tasks
create policy "student_tasks_select" on public.student_tasks
  for select using (
    student_id = public.current_student_id()
    or public.is_mentor_of_student(student_id)
    or public.is_admin()
  );
create policy "student_tasks_mentor_write" on public.student_tasks
  for insert with check (
    public.is_admin() or public.is_mentor_of_student(student_id)
  );
create policy "student_tasks_mentor_update" on public.student_tasks
  for update using (
    public.is_admin() or public.is_mentor_of_student(student_id)
  );
create policy "student_tasks_admin_delete" on public.student_tasks
  for delete using (public.is_admin());

-- submissions
create policy "submissions_select" on public.submissions
  for select using (
    student_id = public.current_student_id()
    or public.is_mentor_of_student(student_id)
    or public.is_admin()
  );
create policy "submissions_student_insert" on public.submissions
  for insert with check (
    student_id = public.current_student_id()
    and exists (
      select 1 from public.student_tasks st
      where st.id = submissions.student_task_id
        and st.student_id = public.current_student_id()
    )
  );
create policy "submissions_mentor_review_update" on public.submissions
  for update using (
    public.is_admin() or public.is_mentor_of_student(student_id)
  );

-- sessions
create policy "sessions_select" on public.sessions
  for select using (
    public.is_admin()
    or mentor_id = public.current_mentor_id()
    or session_type = 'global'
    or exists (
      select 1 from public.session_attendees sa
      where sa.session_id = sessions.id and sa.student_id = public.current_student_id()
    )
  );
create policy "sessions_mentor_all" on public.sessions
  for all using (
    public.is_admin() or mentor_id = public.current_mentor_id()
  ) with check (
    public.is_admin() or mentor_id = public.current_mentor_id()
  );

-- session_attendees
create policy "session_attendees_select" on public.session_attendees
  for select using (
    student_id = public.current_student_id()
    or public.is_admin()
    or exists (
      select 1 from public.sessions s
      where s.id = session_attendees.session_id and s.mentor_id = public.current_mentor_id()
    )
  );
create policy "session_attendees_mentor_write" on public.session_attendees
  for all using (
    public.is_admin()
    or exists (
      select 1 from public.sessions s
      where s.id = session_attendees.session_id and s.mentor_id = public.current_mentor_id()
    )
  ) with check (
    public.is_admin()
    or exists (
      select 1 from public.sessions s
      where s.id = session_attendees.session_id and s.mentor_id = public.current_mentor_id()
    )
  );

-- messages (assigned student <-> mentor only; admin can audit all)
create policy "messages_select" on public.messages
  for select using (
    sender_id = auth.uid()
    or receiver_id = auth.uid()
    or public.is_admin()
  );
create policy "messages_insert_assigned" on public.messages
  for insert with check (
    sender_id = auth.uid()
    and (public.is_assigned_chat_partner(receiver_id) or public.is_admin())
  );
create policy "messages_update_read" on public.messages
  for update using (receiver_id = auth.uid() or public.is_admin());

-- notifications
create policy "notifications_select_own" on public.notifications
  for select using (user_id = auth.uid() or public.is_admin());
create policy "notifications_update_own" on public.notifications
  for update using (user_id = auth.uid() or public.is_admin());
create policy "notifications_admin_insert" on public.notifications
  for insert with check (public.is_admin());

-- achievements
create policy "achievements_select_all" on public.achievements
  for select using (auth.role() = 'authenticated');
create policy "achievements_admin_all" on public.achievements
  for all using (public.is_admin()) with check (public.is_admin());

-- student_achievements
create policy "student_achievements_select" on public.student_achievements
  for select using (
    student_id = public.current_student_id()
    or public.is_mentor_of_student(student_id)
    or public.is_admin()
  );
create policy "student_achievements_admin_all" on public.student_achievements
  for all using (public.is_admin()) with check (public.is_admin());

-- ============================================================================
-- 5. STORAGE BUCKETS (Free Tier: 1 GB total)
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public, file_size_limit)
values ('submissions', 'submissions', false, 5242880) -- 5 MB max
on conflict (id) do nothing;

-- Avatars: anyone authenticated can view; user or admin can upload under own folder
create policy "avatars_read" on storage.objects
  for select using (bucket_id = 'avatars');
create policy "avatars_upload_own" on storage.objects
  for insert with check (
    bucket_id = 'avatars'
    and (auth.uid()::text = (storage.foldername(name))[1] or public.is_admin())
  );

-- Submissions: private, student uploads to <user_id>/<file>; student, assigned mentor, or admin can read
create policy "submissions_storage_upload_own" on storage.objects
  for insert with check (
    bucket_id = 'submissions'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
create policy "submissions_storage_read" on storage.objects
  for select using (
    bucket_id = 'submissions'
    and (
      auth.uid()::text = (storage.foldername(name))[1]
      or public.is_admin()
      or exists (
        select 1 from public.student_profiles sp
        where sp.user_id::text = (storage.foldername(name))[1]
          and public.is_mentor_of_student(sp.id)
      )
    )
  );
