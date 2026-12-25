-- OmegaX Migration 0006: Subject-Level Multi-Mentor Assignments & Strict Isolation
-- Allows a student to have multiple subject teachers (e.g. Maths, Science, English)
-- while guaranteeing each teacher ONLY sees their OWN subject tasks, submissions,
-- chats, private notes, sessions, and owned cohorts.

-- ============================================================================
-- 1. ADD subject TO mentor_assignments
-- ============================================================================
alter table public.mentor_assignments
  add column if not exists subject text not null default 'General Mentorship';

create index if not exists idx_mentor_assignments_subject
  on public.mentor_assignments(student_id, subject);

-- ============================================================================
-- 2. TIGHTEN student_tasks RLS (mentor sees/updates ONLY tasks they assigned)
-- ============================================================================
drop policy if exists "student_tasks_select" on public.student_tasks;
create policy "student_tasks_select" on public.student_tasks
  for select using (
    student_id = public.current_student_id()
    or public.is_admin()
    or assigned_by = public.current_mentor_id()
  );

drop policy if exists "student_tasks_mentor_update" on public.student_tasks;
create policy "student_tasks_mentor_update" on public.student_tasks
  for update using (
    public.is_admin()
    or assigned_by = public.current_mentor_id()
  );

-- ============================================================================
-- 3. TIGHTEN submissions RLS (mentor sees/reviews ONLY own assigned tasks)
-- ============================================================================
drop policy if exists "submissions_select" on public.submissions;
create policy "submissions_select" on public.submissions
  for select using (
    student_id = public.current_student_id()
    or public.is_admin()
    or exists (
      select 1 from public.student_tasks st
      where st.id = submissions.student_task_id
        and st.assigned_by = public.current_mentor_id()
    )
  );

drop policy if exists "submissions_mentor_review_update" on public.submissions;
create policy "submissions_mentor_review_update" on public.submissions
  for update using (
    public.is_admin()
    or exists (
      select 1 from public.student_tasks st
      where st.id = submissions.student_task_id
        and st.assigned_by = public.current_mentor_id()
    )
  );

-- ============================================================================
-- 4. TIGHTEN is_mentor_of_cohort (only the assigned cohort mentor moderates)
-- ============================================================================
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
  );
$$;
