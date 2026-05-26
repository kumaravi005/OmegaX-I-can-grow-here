# LAYER 2 — Database Schema

## Enum Types
- `user_role`: 'student', 'mentor', 'core_admin'
- `task_status`: 'assigned', 'submitted', 'reviewed', 'overdue'
- `task_type`: 'template', 'custom'
- `growth_level`: 'Explorer', 'Learner', 'Builder', 'Challenger', 'Future Leader', 'OmegaX Elite'

## 1. `users` (Managed by Supabase Auth)
- `id` (UUID, PK)
- `email` (String, Unique)
- `phone` (String, Unique)
- `created_at` (Timestamp)
- `role` (user_role Enum)

## 2. `student_profiles`
- `id` (UUID, PK)
- `user_id` (UUID, FK -> users.id, Unique)
- `full_name` (String)
- `class_level` (Integer, 8-12)
- `school_name` (String)
- `city` (String)
- `referral_source` (String)
- `growth_level` (growth_level Enum)
- `consistency_score` (Integer, Default 0)
- `avatar_url` (String)
- `created_at` (Timestamp)

## 3. `mentors`
- `id` (UUID, PK)
- `user_id` (UUID, FK -> users.id, Unique)
- `full_name` (String)
- `bio` (Text)
- `expertise` (Text Array)
- `avatar_url` (String)
- `created_at` (Timestamp)

## 4. `mentor_assignments`
- `id` (UUID, PK)
- `student_id` (UUID, FK -> student_profiles.id)
- `mentor_id` (UUID, FK -> mentors.id)
- `is_primary` (Boolean, Default true)
- `created_at` (Timestamp)

## 5. `tasks`
- `id` (UUID, PK)
- `title` (String)
- `description` (Text)
- `category` (String)
- `task_type` (task_type Enum)
- `created_by_mentor` (UUID, FK -> mentors.id)
- `created_at` (Timestamp)

## 6. `student_tasks` (The Assignment)
- `id` (UUID, PK)
- `task_id` (UUID, FK -> tasks.id)
- `student_id` (UUID, FK -> student_profiles.id)
- `assigned_by` (UUID, FK -> mentors.id)
- `status` (task_status Enum)
- `deadline` (Timestamp)
- `assigned_at` (Timestamp)

## 7. `submissions`
- `id` (UUID, PK)
- `student_task_id` (UUID, FK -> student_tasks.id, Unique)
- `student_id` (UUID, FK -> student_profiles.id)
- `content` (Text)
- `attachment_url` (String, Optional)
- `submitted_at` (Timestamp)
- `mentor_feedback` (Text, Optional)
- `reviewed_at` (Timestamp, Optional)

## 8. `sessions`
- `id` (UUID, PK)
- `mentor_id` (UUID, FK -> mentors.id)
- `title` (String)
- `description` (Text)
- `session_type` (Enum: '1on1', 'group', 'global')
- `meeting_link` (String)
- `scheduled_at` (Timestamp)

## 9. `session_attendees`
- `id` (UUID, PK)
- `session_id` (UUID, FK -> sessions.id)
- `student_id` (UUID, FK -> student_profiles.id)
- `attended` (Boolean, Default false)

## 10. `messages` (Chat)
- `id` (UUID, PK)
- `sender_id` (UUID, FK -> users.id)
- `receiver_id` (UUID, FK -> users.id)
- `content` (Text)
- `sent_at` (Timestamp)
- `read_at` (Timestamp, Optional)

## 11. `notifications`
- `id` (UUID, PK)
- `user_id` (UUID, FK -> users.id)
- `type` (String)
- `title` (String)
- `message` (Text)
- `is_read` (Boolean, Default false)
- `created_at` (Timestamp)

## 12. `achievements`
- `id` (UUID, PK)
- `title` (String)
- `icon_url` (String)
- `description` (Text)

## 13. `student_achievements`
- `id` (UUID, PK)
- `student_id` (UUID, FK -> student_profiles.id)
- `achievement_id` (UUID, FK -> achievements.id)
- `awarded_at` (Timestamp)

## Data Lifecycle & RLS Roles
- **Student**: Read-only access to assigned Tasks, Profiles, Achievements, Sessions. Write access to Submissions and Messages (only to assigned mentor).
- **Mentor**: Read-only access to assigned Student Profiles. Write access to Tasks, Student Tasks, Sessions, Submissions (feedback only), Messages.
- **Admin**: Full access.
