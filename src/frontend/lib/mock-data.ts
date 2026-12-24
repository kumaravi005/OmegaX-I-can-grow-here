export type GrowthLevel =
  | "Explorer"
  | "Learner"
  | "Builder"
  | "Challenger"
  | "Future Leader"
  | "OmegaX Elite";

export type TaskStatus = "assigned" | "submitted" | "reviewed" | "overdue";

export interface StudentSummary {
  id: string;
  userId?: string;
  fullName: string;
  mobile: string;
  classLevel: number;
  schoolName: string;
  city: string;
  growthLevel: GrowthLevel;
  consistencyScore: number;
  streakDays: number;
  lastActive: string;
  assignedMentorId: string | null;
  isActive?: boolean;
}

export interface MentorSummary {
  id: string;
  userId?: string;
  fullName: string;
  mobile: string;
  expertise: string[];
  bio: string;
  studentCount: number;
  isActive?: boolean;
}

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  category: string;
  taskType: "template" | "custom";
  status: TaskStatus;
  dueLabel: string;
  deadlineIso: string;
  mentorNote?: string;
  submissionText?: string;
  submissionFileName?: string;
  mentorFeedback?: string;
  reviewedAt?: string;
  studentId: string;
  studentName: string;
  slaHoursRemaining?: number;
  extensionStatus?: "none" | "pending" | "approved" | "rejected";
  extensionReason?: string;
  hasAttachment?: boolean;
}

export interface SessionItem {
  id: string;
  title: string;
  description: string;
  sessionType: "1on1" | "group" | "global";
  mentorName: string;
  scheduledLabel: string;
  scheduledIso?: string;
  startsInMinutes: number;
  meetingLink: string;
}

export interface ChatMessage {
  id: string;
  senderRole: "student" | "mentor";
  senderName: string;
  partnerId: string;
  partnerName: string;
  content: string;
  timeLabel: string;
  isRead?: boolean;
}

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
}

export interface MentorNoteItem {
  id: string;
  studentId: string;
  note: string;
  createdLabel: string;
}

export interface WeeklyCheckinItem {
  id: string;
  studentId: string;
  studentName: string;
  mood: "confident" | "okay" | "stuck";
  hoursStudied: number;
  note: string;
  createdLabel: string;
}

export interface ResourceItem {
  id: string;
  title: string;
  description: string;
  url: string;
  kind: "video" | "article" | "pdf" | "roadmap";
  category: string;
}

export const GROWTH_LEVELS: { level: GrowthLevel; minPoints: number }[] = [
  { level: "Explorer", minPoints: 0 },
  { level: "Learner", minPoints: 100 },
  { level: "Builder", minPoints: 250 },
  { level: "Challenger", minPoints: 450 },
  { level: "Future Leader", minPoints: 700 },
  { level: "OmegaX Elite", minPoints: 1000 },
];

export const TASK_TEMPLATES = [
  {
    title: "2-Minute Self Introduction Video Script",
    category: "Communication",
    description:
      "Write a crisp 150-word introduction covering your interests, hometown, and one skill you want to build this month.",
  },
  {
    title: "Explore 3 Future Careers",
    category: "Career Discovery",
    description:
      "Research 3 modern careers you didn't know existed last year. Note required skills, daily work, and one role model.",
  },
  {
    title: "7-Day Morning Focus Habit Log",
    category: "Discipline",
    description:
      "Spend 30 distraction-free minutes each morning studying or building a skill. Log your completion for 7 consecutive days.",
  },
];

export const MOCK_MENTORS: MentorSummary[] = [
  {
    id: "m-1",
    fullName: "Aarav Sharma",
    mobile: "9876501111",
    expertise: ["Software Engineering", "Problem Solving"],
    bio: "From Patna, now building scalable apps in Bangalore.",
    studentCount: 8,
  },
  {
    id: "m-2",
    fullName: "Neha Verma",
    mobile: "9876502222",
    expertise: ["Product Design", "Communication"],
    bio: "From Ranchi, now designing user-first products in Delhi.",
    studentCount: 6,
  },
  {
    id: "m-3",
    fullName: "Kabir Mehta",
    mobile: "9876503333",
    expertise: ["Content Creation", "Public Speaking"],
    bio: "From Muzaffarpur, now leading creator strategy in Mumbai.",
    studentCount: 5,
  },
];

export const MOCK_STUDENTS: StudentSummary[] = [
  {
    id: "s-1",
    fullName: "Riya Kumari",
    mobile: "9812345670",
    classLevel: 10,
    schoolName: "DAV Public School",
    city: "Patna",
    growthLevel: "Learner",
    consistencyScore: 185,
    streakDays: 6,
    lastActive: "12 min ago",
    assignedMentorId: "m-1",
  },
  {
    id: "s-2",
    fullName: "Ankit Yadav",
    mobile: "9812345671",
    classLevel: 11,
    schoolName: "St. Xavier's High School",
    city: "Ranchi",
    growthLevel: "Builder",
    consistencyScore: 290,
    streakDays: 11,
    lastActive: "2 hrs ago",
    assignedMentorId: "m-1",
  },
  {
    id: "s-3",
    fullName: "Priya Singh",
    mobile: "9812345672",
    classLevel: 9,
    schoolName: "Kendriya Vidyalaya",
    city: "Muzaffarpur",
    growthLevel: "Explorer",
    consistencyScore: 60,
    streakDays: 2,
    lastActive: "4 days ago",
    assignedMentorId: "m-1",
  },
  {
    id: "s-4",
    fullName: "Vivek Raj",
    mobile: "9812345673",
    classLevel: 12,
    schoolName: "Delhi Public School",
    city: "Gaya",
    growthLevel: "Explorer",
    consistencyScore: 40,
    streakDays: 1,
    lastActive: "Yesterday",
    assignedMentorId: null,
  },
  {
    id: "s-5",
    fullName: "Sneha Bharti",
    mobile: "9812345674",
    classLevel: 8,
    schoolName: "Notre Dame Academy",
    city: "Bhagalpur",
    growthLevel: "Explorer",
    consistencyScore: 25,
    streakDays: 3,
    lastActive: "3 hrs ago",
    assignedMentorId: null,
  },
];

export const MOCK_TASKS: TaskItem[] = [
  {
    id: "t-1",
    title: "2-Minute Self Introduction Script",
    description:
      "Write a crisp 150-word introduction covering your hometown, strengths, and one career area you want to explore this month.",
    category: "Communication",
    taskType: "template",
    status: "assigned",
    dueLabel: "Due in 2 days",
    deadlineIso: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    mentorNote: "Keep it natural — speak like you are introducing yourself to a mentor, not reading an essay.",
    studentId: "s-1",
    studentName: "Riya Kumari",
  },
  {
    id: "t-2",
    title: "Explore 3 Tech & Non-Tech Careers",
    description:
      "Pick three careers you find interesting, list the core skills required, and write one question you want to ask during our 1-on-1.",
    category: "Career Discovery",
    taskType: "custom",
    status: "submitted",
    dueLabel: "Submitted 6h ago",
    deadlineIso: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(),
    submissionText:
      "I explored Product Design, Cybersecurity, and Data Storytelling. Product Design stood out because it blends psychology and creativity.",
    submissionFileName: "career-notes-ankit.pdf",
    studentId: "s-2",
    studentName: "Ankit Yadav",
    slaHoursRemaining: 1.8,
  },
  {
    id: "t-3",
    title: "Daily Reading & Summary Habit",
    description:
      "Read one article about emerging technology or entrepreneurship and summarize 3 key takeaways in your own words.",
    category: "Discipline",
    taskType: "template",
    status: "submitted",
    dueLabel: "Submitted 2h ago",
    deadlineIso: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    submissionText:
      "Read about how UPI transformed small businesses in tier-2/3 cities. Biggest takeaway: solving simple everyday friction scales fast.",
    studentId: "s-1",
    studentName: "Riya Kumari",
    slaHoursRemaining: 5.7,
  },
  {
    id: "t-4",
    title: "Month 1 Goal Setting Sheet",
    description:
      "Define 2 academic goals and 1 personal skill goal for the next 4 weeks with clear weekly checkpoints.",
    category: "Planning",
    taskType: "template",
    status: "reviewed",
    dueLabel: "Reviewed 2 days ago",
    deadlineIso: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    submissionText:
      "Goal 1: Complete trigonometry practice daily. Goal 2: Build confidence speaking English for 5 minutes every day.",
    mentorFeedback:
      "Great clarity, Riya! Break Goal 2 into smaller daily topics so it stays effortless and fun.",
    reviewedAt: "2 days ago",
    studentId: "s-1",
    studentName: "Riya Kumari",
  },
  {
    id: "t-5",
    title: "Weekly Reflection Check-in",
    description:
      "Share your biggest win, one distraction you noticed, and how you'll handle it next week.",
    category: "Reflection",
    taskType: "template",
    status: "reviewed",
    dueLabel: "Reviewed last week",
    deadlineIso: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
    submissionText:
      "Win: Finished all 5 planned study blocks. Distraction: Scrolling shorts right after school.",
    mentorFeedback:
      "Awesome self-awareness. Try keeping your phone in another room for the first 30 minutes after school.",
    reviewedAt: "6 days ago",
    studentId: "s-1",
    studentName: "Riya Kumari",
  },
];

export const MOCK_SESSIONS: SessionItem[] = [
  {
    id: "ses-1",
    title: "Week 2: 1-on-1 Deep Dive with Aarav",
    description: "Review your communication task and plan next week's skill goal.",
    sessionType: "1on1",
    mentorName: "Aarav Sharma",
    scheduledLabel: "Today • 6:30 PM",
    scheduledIso: new Date(Date.now() + 8 * 60 * 1000).toISOString(),
    startsInMinutes: 8,
    meetingLink: "https://meet.jit.si/OmegaX-Mentorship-ses-1",
  },
  {
    id: "ses-2",
    title: "Week 3: Micro-Cohort Pitch Practice",
    description: "Small group of 6 students practicing crisp 90-second introductions.",
    sessionType: "group",
    mentorName: "Neha Verma",
    scheduledLabel: "In 2 days • 5:00 PM",
    scheduledIso: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    startsInMinutes: 2880,
    meetingLink: "https://meet.jit.si/OmegaX-Mentorship-ses-2",
  },
  {
    id: "ses-3",
    title: "Global Kickoff: Future Careers 2027",
    description: "All mentors and students together exploring high-growth career paths.",
    sessionType: "global",
    mentorName: "All Mentors",
    scheduledLabel: "Next Week • 11:00 AM",
    scheduledIso: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    startsInMinutes: 10080,
    meetingLink: "https://meet.jit.si/OmegaX-Mentorship-ses-3",
  },
];

export const MOCK_MESSAGES: ChatMessage[] = [
  {
    id: "msg-1",
    senderRole: "mentor",
    senderName: "Aarav Sharma",
    partnerId: "s-1",
    partnerName: "Riya Kumari",
    content: "Hey Riya! Loved your goal sheet. How is the intro script coming along?",
    timeLabel: "10:15 AM",
  },
  {
    id: "msg-2",
    senderRole: "student",
    senderName: "Riya Kumari",
    partnerId: "s-1",
    partnerName: "Riya Kumari",
    content: "Hi bhaiya! Almost done — I'll refine the ending and submit by evening.",
    timeLabel: "10:22 AM",
  },
  {
    id: "msg-3",
    senderRole: "mentor",
    senderName: "Aarav Sharma",
    partnerId: "s-2",
    partnerName: "Ankit Yadav",
    content: "Saw your career notes PDF. I'll review it right before our evening call!",
    timeLabel: "Yesterday",
  },
];

export const MOCK_ACHIEVEMENTS: AchievementItem[] = [
  {
    id: "ach-1",
    title: "First Step",
    description: "Completed your very first OmegaX task.",
    unlocked: true,
  },
  {
    id: "ach-2",
    title: "5-Day Spark",
    description: "Maintained a 5-day consistency streak.",
    unlocked: true,
  },
  {
    id: "ach-3",
    title: "Discovery Graduate",
    description: "Completed the 7-day Discovery Week.",
    unlocked: true,
  },
  {
    id: "ach-4",
    title: "Sharp Communicator",
    description: "Complete 3 communication tasks.",
    unlocked: false,
  },
  {
    id: "ach-5",
    title: "30-Day Habit Builder",
    description: "Stay consistent for 30 days straight.",
    unlocked: false,
  },
  {
    id: "ach-6",
    title: "OmegaX Elite",
    description: "Reach 1,000 consistency points.",
    unlocked: false,
  },
];

export const MOCK_MENTOR_NOTES: MentorNoteItem[] = [
  {
    id: "note-1",
    studentId: "s-1",
    note: "Very consistent with written tasks; encourage her to speak up more in Week 3 group calls.",
    createdLabel: "2 days ago",
  },
  {
    id: "note-2",
    studentId: "s-3",
    note: "Quiet since last week — follow up on WhatsApp with parent before Sunday.",
    createdLabel: "Yesterday",
  },
];

export const MOCK_WEEKLY_CHECKINS: WeeklyCheckinItem[] = [
  {
    id: "chk-1",
    studentId: "s-1",
    studentName: "Riya Kumari",
    mood: "confident",
    hoursStudied: 14,
    note: "Completed morning reading habit 6 days straight!",
    createdLabel: "Today",
  },
  {
    id: "chk-2",
    studentId: "s-3",
    studentName: "Priya Singh",
    mood: "stuck",
    hoursStudied: 5,
    note: "Struggling to balance school exams and evening tasks.",
    createdLabel: "Yesterday",
  },
];

export const MOCK_RESOURCES: ResourceItem[] = [
  {
    id: "res-1",
    title: "How to Speak Confidently in English (Small-Town Guide)",
    description: "Practical 10-minute daily speaking routine with zero grammar panic.",
    url: "https://www.youtube.com/results?search_query=english+speaking+confidence+for+students",
    kind: "video",
    category: "Communication",
  },
  {
    id: "res-2",
    title: "Class 10–12 Future Career Paths Roadmap",
    description: "Overview of tech, design, defense, commerce, and emerging AI careers.",
    url: "https://roadmap.sh",
    kind: "roadmap",
    category: "Career Discovery",
  },
  {
    id: "res-3",
    title: "Build a 30-Minute Daily Deep Focus Habit",
    description: "Simple framework to stop scrolling and stay consistent after school.",
    url: "https://jamesclear.com/atomic-habits-summary",
    kind: "article",
    category: "Discipline",
  },
];
