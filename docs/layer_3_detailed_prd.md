# LAYER 3 — Detailed PRD

## Feature 1: Student Onboarding & Discovery Week
- **Purpose**: Seamlessly register small-town students, gather baseline data, and introduce them to the mentorship model.
- **Workflow**:
  1. User lands on page, clicks "Join Discovery Week".
  2. Submits Registration Form (Name, Class, School, City, Phone).
  3. Phone/Email verified via OTP.
  4. Redirected to Welcome Flow explaining Discovery Week.
  5. Student lands on Dashboard; Status = "In Discovery".
- **Validations**: Valid phone/email, Class must be 8-12.
- **Edge Cases**: Incomplete profile (force complete on next login).
- **UI Behavior**: Confetti on completion, smooth step-by-step wizard.
- **Notifications**: "Welcome to OmegaX Discovery Week" email/SMS.
- **Business Rules**: No mentor assigned immediately. Mentor assigned after 7 days by Core Admin.

## Feature 2: Task Assignment & Submission System (The Core Loop)
- **Purpose**: Drive consistent student growth through actionable tasks.
- **Workflow (Mentor)**:
  1. Mentor goes to Student Profile.
  2. Selects "Assign Task".
  3. Chooses Template or creates Custom Task.
  4. Sets Deadline and assigns.
- **Workflow (Student)**:
  1. Student sees active task on Dashboard.
  2. Executes task in real-world.
  3. Clicks "Submit Progress", enters text or uploads proof.
- **Workflow (Mentor Review)**:
  1. Mentor sees submission in queue.
  2. Reviews within 8 hours.
  3. Leaves feedback, marks "reviewed".
- **Validations**: File uploads max 5MB. Cannot submit after deadline without mentor extension.
- **Actions**: Request Extension, Submit, Review.
- **UI Behavior**: Countdown timer for deadlines. Visual highlight for "Pending Review".
- **Notifications**: Student receives push/email when assigned and when reviewed.
- **Business Rules**: Mentors MUST review within 8 hours. Missed reviews trigger admin alerts.

## Feature 3: Mentorship Session Scheduling
- **Purpose**: Facilitate the 4-week structured mentorship cycle.
- **Workflow**:
  1. Mentor creates a session (1on1 or Group).
  2. Adds meeting link.
  3. Students see upcoming session on dashboard.
  4. Students join via platform link.
- **Validations**: No overlapping sessions for the same mentor.
- **Notifications**: 24hr and 1hr session reminders to students.

## Feature 4: Growth Tracking & Consistency System
- **Purpose**: Motivate students without toxic competition.
- **Workflow**:
  1. Every reviewed task adds points to the Consistency Score.
  2. Hitting thresholds unlocks new Growth Levels (Explorer -> Learner).
  3. System auto-awards Achievement Badges.
- **UI Behavior**: Visual progress bar on dashboard. Celebration animations for leveling up.
- **Business Rules**: Missing deadlines deducts consistency score.

## Feature 5: In-Platform Communication
- **Purpose**: Safe, monitored communication.
- **Workflow**:
  1. Simple chat interface between student and primary mentor.
- **Business Rules**: No image sharing in chat (only in submissions). Admin can audit all chats. No student-to-student private chat initially (only group sessions).
