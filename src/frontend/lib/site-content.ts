export const CONTACT_PHONE = "8789198034";
export const CONTACT_PHONE_DISPLAY = "+91 87891 98034";
export const WHATSAPP_URL = "https://wa.me/918789198034";
export const TEL_URL = "tel:+918789198034";

export const PUBLIC_NAV_ITEMS = [
  { href: "/program", label: "Program" },
  { href: "/about", label: "About" },
  { href: "/mentors", label: "Mentors" },
  { href: "/pricing", label: "Pricing" },
  { href: "/contact", label: "Contact" },
] as const;

export interface MentorProfile {
  name: string;
  role: string;
  location: string;
  bio: string;
  photo: string;
  color: string;
  cutout: boolean;
  imageClass: string;
}

export const MENTORS: MentorProfile[] = [
  {
    name: "Vikash Kumar",
    role: "PCMB Expert",
    location: "Samastipur, Bihar",
    bio: "6 years of teaching experience in Physics, Chemistry, Maths, and Biology. Mentored 100+ topper students with clear concepts and disciplined exam prep.",
    photo: "/mentor-vikash.png",
    color: "#03AED2",
    cutout: true,
    imageClass: "object-cover object-[50%_10%] scale-[1.16] group-hover:scale-[1.2]",
  },
  {
    name: "Priyanka Kumari",
    role: "Arts Expert",
    location: "Samastipur, Bihar",
    bio: "4 years of teaching experience in Arts. Cleared multiple general competition exams. Helps students build simple study habits and clear exam strategy.",
    photo: "/mentor-priyanka.jpg",
    color: "#F8DE22",
    cutout: false,
    imageClass: "object-cover object-top group-hover:scale-[1.03]",
  },
  {
    name: "Avinash Kumar",
    role: "AI/ML Engineer",
    location: "Samastipur, Bihar",
    bio: "3 years of teaching and 2 years of tech industry experience. Helps students build coding skills, tech clarity, and strong problem-solving habits.",
    photo: "/mentor-avinash.jpg",
    color: "#F45B26",
    cutout: false,
    imageClass: "object-cover object-[50%_35%] group-hover:scale-[1.03]",
  },
  {
    name: "Dheeraj Kumar",
    role: "Data Engineer",
    location: "Hyderabad, Telangana",
    bio: "Guides students exploring data, analytics, and modern engineering careers with strong fundamentals and practical direction.",
    photo: "/mentor-dheeraj.jpg",
    color: "#D12052",
    cutout: false,
    imageClass: "object-cover object-[50%_18%] group-hover:scale-[1.03]",
  },
  {
    name: "Sabyasachi Panda",
    role: "Software Engineer",
    location: "Baleswar, Odisha",
    bio: "Helps students learn core programming, build real-world projects, and plan their path into software engineering.",
    photo: "/mentor-sabyasachi.jpg",
    color: "#03AED2",
    cutout: false,
    imageClass: "object-cover object-[50%_26%] scale-[1.38] group-hover:scale-[1.42]",
  },
];

export const TIMELINE_WEEKS = [
  {
    title: "Week 1: Monthly Kickoff",
    desc: "All mentors and students meet together to set goals and join career Q&A.",
    details:
      "A live kickoff session where students and mentors meet together virtually. We align on the month's study priorities, explore real career options, and answer student questions openly.",
    metrics: { type: "Collaboration", value: "Combined", progress: 100 },
    color: "#03AED2",
    nodes: [
      { label: "Lead Mentor", role: "expert", x: 50, y: 15 },
      { label: "You", role: "student-active", x: 20, y: 70 },
      { label: "Student B", role: "student", x: 40, y: 80 },
      { label: "Student C", role: "student", x: 60, y: 80 },
      { label: "Student D", role: "student", x: 80, y: 70 },
    ],
    connections: [
      { from: 0, to: 1 },
      { from: 0, to: 2 },
      { from: 0, to: 3 },
      { from: 0, to: 4 },
    ],
  },
  {
    title: "Week 2: Personal Check-In",
    desc: "1-on-1 virtual meeting with your lead mentor to plan studies and clear doubts.",
    details:
      "A private virtual meeting to identify your real roadblocks, adjust study targets, and build a realistic daily routine. Your lead mentor addresses subject doubts directly.",
    metrics: { type: "Personalization", value: "Direct", progress: 95 },
    color: "#F8DE22",
    nodes: [
      { label: "Lead Mentor", role: "expert", x: 30, y: 50 },
      { label: "You", role: "student-active", x: 70, y: 50 },
    ],
    connections: [{ from: 0, to: 1 }],
  },
  {
    title: "Week 3: Peer Group Session",
    desc: "Small groups of 5–10 students with similar goals practice and solve together.",
    details:
      "Focused virtual sessions with peers preparing for the same class or goal. Guided by a subject mentor, you discuss problems, share progress, and build speaking clarity in a supportive space.",
    metrics: { type: "Peer Learning", value: "5–10 Students", progress: 85 },
    color: "#F45B26",
    nodes: [
      { label: "Subject Mentor", role: "expert", x: 50, y: 50 },
      { label: "You", role: "student-active", x: 50, y: 15 },
      { label: "Peer 1", role: "student", x: 85, y: 35 },
      { label: "Peer 2", role: "student", x: 75, y: 80 },
      { label: "Peer 3", role: "student", x: 25, y: 80 },
      { label: "Peer 4", role: "student", x: 15, y: 35 },
    ],
    connections: [
      { from: 0, to: 1 },
      { from: 0, to: 2 },
      { from: 0, to: 3 },
      { from: 0, to: 4 },
      { from: 0, to: 5 },
    ],
  },
  {
    title: "Week 4: Progress Review",
    desc: "Review completed targets, fix weak areas, and lock next month's study plan.",
    details:
      "Review your completed tasks, consistency streaks, and submitted work with your mentor. Get honest feedback on weak spots and lock in a clear plan for the next month.",
    metrics: { type: "Accountability", value: "Next Plan", progress: 100 },
    color: "#D12052",
    nodes: [
      { label: "Lead Mentor", role: "expert", x: 30, y: 35 },
      { label: "You (Review)", role: "student-active", x: 70, y: 35 },
      { label: "Next Month Plan", role: "target", x: 50, y: 75 },
    ],
    connections: [
      { from: 0, to: 2 },
      { from: 1, to: 2 },
    ],
  },
];

export const PROGRAM_ROADMAPS = {
  "3m": {
    heading: "3-Month Growth Roadmap",
    subtitle:
      "Move from trial habits to a clear career track, confident speaking, and one full school term report.",
    accent: "#03AED2",
    effectivePrice: "₹500/mo • Save 17%",
    mentors: "1 Primary + 1 Subject Mentor*",
    pauseBuffer: "7-day pause buffer",
    planLabel: "3-Month Growth Pass (₹1,499 / 3 months)",
    phases: [
      {
        tag: "MONTH 1",
        title: "Habit Reset & Baseline",
        desc: "Complete the 4-week foundation cycle, build a 30-min daily focus block, and diagnose academic distractions.",
        color: "#03AED2",
      },
      {
        tag: "MONTH 2",
        title: "Track Lock-In & Subject Support",
        desc: "Choose your goal track (Boards, Engineering, Medical, Defence, General Comp, or Explorer) and unlock subject doubt chat.",
        color: "#F8DE22",
      },
      {
        tag: "MONTH 3",
        title: "Consistency & Term Growth Card",
        desc: "Weekly speaking & problem-solving practice culminating in a structured 90-day progress report shared with parents.",
        color: "#F45B26",
      },
    ],
  },
  "6m": {
    heading: "6-Month Transformation Roadmap",
    subtitle:
      "Deep academic discipline, hands-on mini-projects, and mid-year parent alignment across two full terms.",
    accent: "#F45B26",
    effectivePrice: "₹417/mo • Save 30%",
    mentors: "1 Primary + 2 Subject Mentors*",
    pauseBuffer: "15-day pause buffer",
    planLabel: "6-Month Transformation (₹2,499 / 6 months)",
    phases: [
      {
        tag: "MONTH 1",
        title: "Foundation & Daily Loop",
        desc: "Lock in study routines, goal sheet, and 1-on-1 weekly accountability with your primary mentor.",
        color: "#03AED2",
      },
      {
        tag: "MONTHS 2–3",
        title: "Track Depth & Skill Building",
        desc: "Structured subject guidance, English confidence practice, and peer cohort challenges.",
        color: "#F8DE22",
      },
      {
        tag: "MONTHS 4–5",
        title: "Mock Cycle & Mini-Project",
        desc: "Real exam revision drills or a track-specific mini-project reviewed under our priority queue.",
        color: "#F45B26",
      },
      {
        tag: "MONTH 6",
        title: "Parent Review & Next Roadmap",
        desc: "Dedicated mid-year 1-on-1 parent + student review call and personalized next-stage blueprint.",
        color: "#D12052",
      },
    ],
  },
  "1y": {
    heading: "1-Year Mastery Roadmap",
    subtitle:
      "Complete academic-year mentorship (Apr–Mar) with Exam Sprint mode, up to 3 subject mentors, and a final portfolio.",
    accent: "#F8DE22",
    effectivePrice: "₹375/mo • Save 37%",
    mentors: "1 Primary + 3 Subject Mentors*",
    pauseBuffer: "30-day pause (split OK)",
    planLabel: "1-Year Mastery Pass (₹4,499 / year)",
    phases: [
      {
        tag: "MONTHS 1–3",
        title: "Foundation & Track Clarity",
        desc: "Build daily discipline, pick your exact career track, and set academic + personal benchmarks.",
        color: "#03AED2",
      },
      {
        tag: "MONTHS 4–6",
        title: "Core Mastery & First Portfolio",
        desc: "Complete guided skill tasks, subject doubt cycles, and your mid-year parent roadmap call.",
        color: "#F8DE22",
      },
      {
        tag: "MONTHS 7–9",
        title: "Exam Sprint & Revision Mode",
        desc: "Switch seamlessly into lightweight Board/school exam check-ins and stress-free revision strategy.",
        color: "#F45B26",
      },
      {
        tag: "MONTHS 10–12",
        title: "Quarterly Audits & Certificate",
        desc: "4 quarterly career audits, final OmegaX Growth Portfolio, signed completion certificate, and next-year plan.",
        color: "#D12052",
      },
    ],
  },
} as const;

export const PRICING_PLANS = [
  {
    id: "1m" as const,
    name: "1-Month Starter",
    shortLabel: "1 Month",
    price: "₹599",
    period: "/ month",
    sublabel: "Try structured mentorship",
    summary: "1 Primary Mentor • 12h active SLA",
    extraNote: null as string | null,
    badge: null as string | null,
    featured: false,
    accent: "#03AED2",
    features: [
      "1 Primary Mentor (2 × 1-on-1 calls)",
      "Task & Habit Tracking Loop",
      "Weekly Live Cohort Sessions",
      "12 Active-Hr Review SLA",
    ],
  },
  {
    id: "3m" as const,
    name: "3-Month Growth",
    shortLabel: "3 Months",
    price: "₹1,499",
    period: "/ 3 months",
    sublabel: "₹500/mo • Save 17%",
    summary: "1 Primary + 1 Subject • 7d pause",
    extraNote: "7-day exam/travel pause buffer",
    badge: "POPULAR",
    featured: true,
    accent: "#03AED2",
    features: [
      "1 Primary + 1 Subject Mentor*",
      "Track Lock-In & Weekly Habits",
      "Monthly Term Growth Card",
      "8 Active-Hr Review SLA",
      "7-Day Trust Guarantee",
    ],
  },
  {
    id: "6m" as const,
    name: "6-Month Transform",
    shortLabel: "6 Months",
    price: "₹2,499",
    period: "/ 6 months",
    sublabel: "₹417/mo • Save 30%",
    summary: "1 Primary + 2 Subject • 15d pause",
    extraNote: "15-day exam/travel pause buffer",
    badge: null as string | null,
    featured: false,
    accent: "#F45B26",
    features: [
      "1 Primary + 2 Subject Mentors*",
      "Priority Queue Review (~6–8h)",
      "Mini-Project / Mock Revision Cycle",
      "Mid-Year Parent Roadmap Call",
      "Completion Badge",
    ],
  },
  {
    id: "1y" as const,
    name: "1-Year Mastery",
    shortLabel: "1 Year",
    price: "₹4,499",
    period: "/ year",
    sublabel: "₹375/mo • Save 37%",
    summary: "1 Primary + 3 Subject • 30d pause",
    extraNote: "or 2 split UPI of ₹2,350 (Day 0 & 60)",
    badge: "BEST VALUE",
    featured: false,
    accent: "#F8DE22",
    features: [
      "1 Primary + 3 Subject Mentors*",
      "30-Day Split Pause + Exam Sprint",
      "4 Quarterly Career Audits",
      "Bi-Monthly Parent Check-In Calls",
      "Annual Portfolio & Certificate",
    ],
  },
];

export const PLAN_COMPARISON_ROWS = [
  ["Price (UPI)", "₹599", "₹1,499", "₹2,499", "₹4,499 (or ₹2,350 × 2)"],
  ["Effective / month", "₹599", "₹500 (-17%)", "₹417 (-30%)", "₹375 (-37%)"],
  ["Primary 1-on-1 Mentor", "2 calls / mo", "2 calls / mo", "2 calls / mo", "2 calls / mo"],
  ["Subject Mentors*", "—", "1 Subject", "2 Subjects", "3 Subjects"],
  ["Pause / Exam Buffer", "—", "7 days", "15 days", "30 days (split OK)"],
  ["Exam Sprint Mode", "—", "✓", "✓", "✓ (Full Year)"],
  ["Review SLA (8AM–10PM)", "12 hrs", "8 hrs", "Priority (~6–8h)", "Priority (~6h)"],
  ["Parent Check-In", "On request", "Monthly summary", "Mid-year call", "Bi-monthly calls"],
  ["Final Outcome", "Habit Report", "Term Card", "Mid-Year Plan", "Portfolio + Certificate"],
];

export const FAQ_ITEMS = [
  {
    q: "Is Discovery Week really free?",
    a: "Yes. You can join our free orientation session and complete 1 short intake task to unlock a free 10-minute Career Clarity Call before paying for any plan.",
  },
  {
    q: "How do students get their login and password?",
    a: "Once you register through our form or WhatsApp, the OmegaX Core Admin creates your account using your mobile number and shares your initial password securely. You can change your password anytime inside your dashboard.",
  },
  {
    q: "What happens after the 7-day Discovery Week?",
    a: "Our team reviews your goals and matches you with a primary mentor. You can continue with 1-Month (₹599), 3-Month (₹1,499), 6-Month (₹2,499), or 1-Year Mastery (₹4,499 — or 2 split UPI payments of ₹2,350). Upgrading within 14 days counts only the difference, and you get a 7-day satisfaction switch/refund guarantee.",
  },
  {
    q: "How do multiple subject teachers work?",
    a: "Your Primary Mentor owns your 2 monthly 1-on-1 calls and weekly habit tracking. Extra subject mentors (Maths, Science, Arts, English, etc.) handle async subject doubts, shared workshops, and subject tasks inside their own private subject chat.",
  },
  {
    q: "How do we pay for a plan?",
    a: "We currently accept direct UPI payments with confirmation from the OmegaX team on WhatsApp — simple, safe, and zero extra gateway charges.",
  },
];
