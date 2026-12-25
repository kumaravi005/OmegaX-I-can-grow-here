import type { CareerTrack } from "@/backend/lib/tracks";
import type { CohortGroupData } from "@/frontend/components/CohortGroupPanel";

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
  board?: string;
  careerTrack?: CareerTrack;
  boardFocus?: boolean;
  growthLevel: GrowthLevel;
  consistencyScore: number;
  streakDays: number;
  lastActive: string;
  assignedMentorId: string | null;
  assignedSubject?: string;
  isActive?: boolean;
}

export interface AssignedMentorItem {
  mentorId: string;
  mentorUserId: string;
  fullName: string;
  subject: string;
  isPrimary: boolean;
}

export interface StudentMentorLink {
  studentId: string;
  mentorId: string;
  mentorName: string;
  subject: string;
  isPrimary: boolean;
}

export const SUBJECT_PRESETS = [
  "Maths",
  "Science",
  "Physics",
  "Chemistry",
  "Biology",
  "English",
  "Social Science",
  "Hindi",
  "Computer Science",
  "General Mentorship",
] as const;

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
    board: "CBSE",
    careerTrack: "board_excellence",
    boardFocus: true,
    growthLevel: "Learner",
    consistencyScore: 185,
    streakDays: 6,
    lastActive: "12 min ago",
    assignedMentorId: "m-1",
    assignedSubject: "Maths",
  },
  {
    id: "s-2",
    fullName: "Ankit Yadav",
    mobile: "9812345671",
    classLevel: 11,
    schoolName: "St. Xavier's High School",
    city: "Ranchi",
    board: "CBSE",
    careerTrack: "engineering",
    boardFocus: true,
    growthLevel: "Builder",
    consistencyScore: 290,
    streakDays: 11,
    lastActive: "2 hrs ago",
    assignedMentorId: "m-1",
    assignedSubject: "Physics",
  },
  {
    id: "s-3",
    fullName: "Priya Singh",
    mobile: "9812345672",
    classLevel: 9,
    schoolName: "Kendriya Vidyalaya",
    city: "Muzaffarpur",
    board: "BSEB",
    careerTrack: "medical",
    boardFocus: false,
    growthLevel: "Explorer",
    consistencyScore: 60,
    streakDays: 2,
    lastActive: "4 days ago",
    assignedMentorId: "m-1",
    assignedSubject: "Science",
  },
  {
    id: "s-4",
    fullName: "Vivek Raj",
    mobile: "9812345673",
    classLevel: 12,
    schoolName: "Delhi Public School",
    city: "Gaya",
    board: "BSEB",
    careerTrack: "board_excellence",
    boardFocus: true,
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
    board: "CBSE",
    careerTrack: "engineering",
    boardFocus: false,
    growthLevel: "Explorer",
    consistencyScore: 25,
    streakDays: 3,
    lastActive: "3 hrs ago",
    assignedMentorId: null,
  },
];

const MOCK_BASE_MS = Date.UTC(2026, 11, 25, 13, 0, 0);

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
    deadlineIso: new Date(MOCK_BASE_MS + 2 * 24 * 60 * 60 * 1000).toISOString(),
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
    deadlineIso: new Date(MOCK_BASE_MS + 12 * 60 * 60 * 1000).toISOString(),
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
    deadlineIso: new Date(MOCK_BASE_MS + 24 * 60 * 60 * 1000).toISOString(),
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
    deadlineIso: new Date(MOCK_BASE_MS - 3 * 24 * 60 * 60 * 1000).toISOString(),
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
    deadlineIso: new Date(MOCK_BASE_MS - 9 * 24 * 60 * 60 * 1000).toISOString(),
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
    scheduledIso: new Date(MOCK_BASE_MS).toISOString(),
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
    scheduledIso: new Date(MOCK_BASE_MS + 2 * 24 * 60 * 60 * 1000).toISOString(),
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
    scheduledIso: new Date(MOCK_BASE_MS + 7 * 24 * 60 * 60 * 1000).toISOString(),
    startsInMinutes: 10080,
    meetingLink: "https://meet.jit.si/OmegaX-Mentorship-ses-3",
  },
];

export const MOCK_ASSIGNED_MENTORS: AssignedMentorItem[] = [
  {
    mentorId: "m-1",
    mentorUserId: "mu-1",
    fullName: "Aarav Sharma",
    subject: "Maths",
    isPrimary: true,
  },
  {
    mentorId: "m-2",
    mentorUserId: "mu-2",
    fullName: "Neha Verma",
    subject: "Science",
    isPrimary: false,
  },
  {
    mentorId: "m-3",
    mentorUserId: "mu-3",
    fullName: "Kabir Mehta",
    subject: "English",
    isPrimary: false,
  },
];

export const MOCK_MENTOR_LINKS: StudentMentorLink[] = [
  {
    studentId: "s-1",
    mentorId: "m-1",
    mentorName: "Aarav Sharma",
    subject: "Maths",
    isPrimary: true,
  },
  {
    studentId: "s-1",
    mentorId: "m-2",
    mentorName: "Neha Verma",
    subject: "Science",
    isPrimary: false,
  },
  {
    studentId: "s-1",
    mentorId: "m-3",
    mentorName: "Kabir Mehta",
    subject: "English",
    isPrimary: false,
  },
  {
    studentId: "s-2",
    mentorId: "m-1",
    mentorName: "Aarav Sharma",
    subject: "Physics",
    isPrimary: true,
  },
  {
    studentId: "s-3",
    mentorId: "m-1",
    mentorName: "Aarav Sharma",
    subject: "Science",
    isPrimary: true,
  },
];

export const MOCK_MESSAGES: ChatMessage[] = [
  {
    id: "msg-1",
    senderRole: "mentor",
    senderName: "Aarav Sharma",
    partnerId: "mu-1",
    partnerName: "Aarav Sharma",
    content: "Hey Riya! Loved your trigonometry sheet. Ready for tonight's Maths check-in?",
    timeLabel: "10:15 AM",
  },
  {
    id: "msg-2",
    senderRole: "student",
    senderName: "Riya Kumari",
    partnerId: "mu-1",
    partnerName: "Aarav Sharma",
    content: "Hi sir! Almost done — I'll finish Q10 and submit by evening.",
    timeLabel: "10:22 AM",
  },
  {
    id: "msg-2b",
    senderRole: "mentor",
    senderName: "Neha Verma",
    partnerId: "mu-2",
    partnerName: "Neha Verma",
    content: "Hi Riya! Revise chapter 4 diagrams before Friday's Science session.",
    timeLabel: "Yesterday",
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

export const MOCK_MENTOR_MESSAGES: ChatMessage[] = [
  {
    id: "mmsg-1",
    senderRole: "mentor",
    senderName: "Aarav Sharma",
    partnerId: "s-1",
    partnerName: "Riya Kumari",
    content: "Hey Riya! Loved your trigonometry sheet. Ready for tonight's Maths check-in?",
    timeLabel: "10:15 AM",
  },
  {
    id: "mmsg-2",
    senderRole: "student",
    senderName: "Riya Kumari",
    partnerId: "s-1",
    partnerName: "Riya Kumari",
    content: "Hi sir! Almost done — I'll finish Q10 and submit by evening.",
    timeLabel: "10:22 AM",
  },
  {
    id: "mmsg-3",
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
    description:
      "Start with a 10-minute daily routine: read 1 paragraph aloud, summarize 3 lines in your own words, and record a 60-second voice note on your phone without stopping for grammar.",
    url: "",
    kind: "video",
    category: "Communication",
  },
  {
    id: "res-2",
    title: "Class 10–12 Future Career Paths Roadmap",
    description:
      "Explore 5 clear pathways after 10th/12th: Engineering & Tech (JEE/Coding/Polytechnic), Medical & Allied Health (NEET/Pharmacy), Govt Jobs (SSC/Railway/BPSC), Commerce (CA/Finance), and Defence (NDA).",
    url: "",
    kind: "roadmap",
    category: "Career Discovery",
  },
  {
    id: "res-3",
    title: "Build a 30-Minute Daily Deep Focus Habit",
    description:
      "Pick one fixed 30-minute block right after school, keep your phone in another room, finish one written goal first, and mark your streak inside OmegaX.",
    url: "",
    kind: "article",
    category: "Discipline",
  },
];

export const MOCK_COHORTS: CohortGroupData[] = [
  {
    id: "coh-10-board-cbse",
    name: "Class 10 • Board Excellence (CBSE)",
    careerTrack: "board_excellence",
    classBand: "10",
    boardScope: "CBSE",
    members: [
      {
        studentId: "s-1",
        fullName: "Riya Kumari",
        classLevel: 10,
        board: "CBSE",
        streakDays: 6,
        consistencyScore: 185,
        boardFocus: true,
      },
      {
        studentId: "s-10",
        fullName: "Aman Verma",
        classLevel: 10,
        board: "CBSE",
        streakDays: 9,
        consistencyScore: 220,
        boardFocus: true,
      },
      {
        studentId: "s-11",
        fullName: "Khushi Rani",
        classLevel: 10,
        board: "CBSE",
        streakDays: 4,
        consistencyScore: 140,
        boardFocus: true,
      },
    ],
    messages: [
      {
        id: "cm-1",
        senderId: "m-1",
        senderName: "Aarav Sharma",
        senderRole: "mentor",
        content: "Welcome Class 10 CBSE Board batch! Share your daily 30-min revision win here every evening.",
        timeLabel: "9:00 AM",
      },
      {
        id: "cm-2",
        senderId: "s-10",
        senderName: "Aman Verma",
        senderRole: "student",
        content: "Solved 15 trigonometry PYQs today!",
        timeLabel: "6:15 PM",
      },
    ],
  },
  {
    id: "coh-8-9-eng",
    name: "Class 8–9 • Engineering",
    careerTrack: "engineering",
    classBand: "8-9",
    boardScope: null,
    members: [
      {
        studentId: "s-5",
        fullName: "Sneha Bharti",
        classLevel: 8,
        board: "CBSE",
        streakDays: 3,
        consistencyScore: 25,
        boardFocus: false,
      },
      {
        studentId: "s-12",
        fullName: "Rohit Kumar",
        classLevel: 9,
        board: "BSEB",
        streakDays: 7,
        consistencyScore: 110,
        boardFocus: false,
      },
    ],
    messages: [
      {
        id: "cm-3",
        senderId: "m-1",
        senderName: "Aarav Sharma",
        senderRole: "mentor",
        content: "Great start team! This week try solving 1 logic puzzle before dinner.",
        timeLabel: "Yesterday",
      },
    ],
  },
];
