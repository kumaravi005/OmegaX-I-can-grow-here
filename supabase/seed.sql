-- OmegaX Starter Seed Data (Safe & Idempotent — run after migrations 0001-0004)
-- Populates achievement definitions and reusable starter task templates.

insert into public.achievements (title, description)
values
  ('First Step', 'Completed your very first OmegaX task.'),
  ('5-Day Spark', 'Maintained a 5-day consistency streak.'),
  ('Discovery Graduate', 'Completed 3 reviewed mentorship tasks.'),
  ('Sharp Communicator', 'Completed 3 communication tasks.'),
  ('30-Day Habit Builder', 'Stayed consistent for 30 days straight.'),
  ('OmegaX Elite', 'Reached 1,000 consistency points.')
on conflict (title) do nothing;

insert into public.tasks (title, description, category, task_type)
select v.title, v.description, v.category, 'template'::public.task_type
from (
  values
    (
      '2-Minute Self Introduction Video Script',
      'Write a crisp 150-word introduction covering your interests, hometown, and one skill you want to build this month.',
      'Communication'
    ),
    (
      'Explore 3 Future Careers',
      'Research 3 modern careers you didn''t know existed last year. Note required skills, daily work, and one role model.',
      'Career Discovery'
    ),
    (
      '7-Day Morning Focus Habit Log',
      'Spend 30 distraction-free minutes each morning studying or building a skill. Log your completion for 7 consecutive days.',
      'Discipline'
    )
) as v(title, description, category)
where not exists (
  select 1 from public.tasks t where t.title = v.title and t.task_type = 'template'
);
