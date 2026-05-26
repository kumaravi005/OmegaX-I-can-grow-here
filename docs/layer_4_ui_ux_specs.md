# LAYER 4 — UI/UX Specifications

## General UI Philosophy
- **Theme**: Dark mode by default (high-end, tech-focused).
- **Typography**: Inter / Outfit for headers, highly legible sans-serif for body.
- **Micro-interactions**: Hover effects on cards, smooth route transitions, button scale on click.
- **Mobile First**: All dashboards must be fully responsive. Bottom navigation bar for mobile students.

## Page 1: Student Dashboard (`/student`)
- **Layout**: Sidebar (Desktop) / Bottom Nav (Mobile).
- **Sections**:
  1. **Welcome Section**: "Good morning, [Name]." Shows current Growth Level icon and Streak flames.
  2. **Monthly Focus**: A highlighted card showing the theme of the month (e.g., "Month 1: Communication Basics").
  3. **Active Task Card (Primary)**: Large card showing the current pending task. "Due in 2 days". Big "Submit" button.
  4. **Upcoming Session Card**: Shows next meeting details with "Join" button (disabled until 10 mins before).
  5. **Growth Timeline**: A vertical timeline showing past completed tasks with mentor feedback snippets.
- **Empty States**: If no active tasks: "You're all caught up! Explore the community or wait for your mentor's next assignment."
- **Loading States**: Skeleton loaders for timeline and task cards.

## Page 2: Student Task Submission Modal
- **Layout**: Overlays the dashboard.
- **Content**: Task Title, Description, and Mentor Notes.
- **Inputs**: A rich-text area for reflection/submission. File upload drag-and-drop zone.
- **Buttons**: "Submit for Review" (Primary), "Cancel" (Ghost).
- **Validation State**: Button disabled if text area is empty.

## Page 3: Mentor Dashboard (`/mentor`)
- **Layout**: Sidebar navigation.
- **Sections**:
  1. **Overview Metrics**: Total students, Submissions Pending Review, Upcoming Sessions.
  2. **Action Queue (Most Important)**: List of student submissions needing review within 8 hours. Red highlight if SLA is approaching.
  3. **My Students (Grid)**: Cards for each assigned student showing their consistency score and last active date.
- **Actions**: Click student card -> Opens Student Detail View to assign tasks.

## Page 4: Admin Control Panel (`/admin`)
- **Layout**: Dense, data-rich table layout.
- **Sections**:
  1. **Alerts**: Mentors missing SLAs, Inactive students.
  2. **User Management**: Switch between Students and Mentors tables.
  3. **Assignment Tool**: Drag-and-drop or select interface to assign unassigned Discovery Week students to Mentors.

## Global Components
- **Toasts**: Non-intrusive bottom-right notifications for success/error states.
- **Badges**: Pill-shaped status indicators (Pending, Reviewed, Overdue).
