"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Compass,
  Cpu,
  Flame,
  GraduationCap,
  MapPin,
  MessageCircle,
  Phone,
  Shield,
  ShieldCheck,
  Stethoscope,
  Video,
  X,
} from "lucide-react";
import { PublicPageShell } from "@/frontend/components/PublicPageShell";
import { ClaritySessionModal } from "@/frontend/components/ClaritySessionModal";
import {
  CONTACT_PHONE,
  FAQ_ITEMS,
  MENTORS,
  PRICING_PLANS,
  TEL_URL,
  TIMELINE_WEEKS,
  WHATSAPP_URL,
} from "@/frontend/lib/site-content";

const MENTOR_HIGHLIGHTS: Record<string, string> = {
  "Vikash Kumar": "6 yrs teaching • 100+ toppers",
  "Priyanka Kumari": "4 yrs teaching • Govt exams",
  "Avinash Kumar": "3 yrs teaching • 2 yrs industry",
  "Dheeraj Kumar": "Data & Analytics mentor",
  "Sabyasachi Panda": "Software & Projects mentor",
};

const TRACK_CARDS = [
  {
    title: "Board Excellence",
    meta: "Classes 10 & 12 • CBSE & BSEB",
    desc: "Dedicated board groups, subject mentors, and pre-exam revision check-ins.",
    icon: GraduationCap,
  },
  {
    title: "Engineering & Tech",
    meta: "JEE • Math & Coding",
    desc: "Strong math fundamentals, logical problem-solving, and software career clarity.",
    icon: Cpu,
  },
  {
    title: "Medical & Allied Health",
    meta: "NEET • PCB & Boards",
    desc: "Structured daily revision blocks balancing school boards and entrance goals.",
    icon: Stethoscope,
  },
  {
    title: "General Competitions",
    meta: "Arts • GK • Govt Exams",
    desc: "Practical study strategy led by mentors who have cleared competitive exams.",
    icon: BookOpen,
  },
  {
    title: "Defence",
    meta: "NDA & Armed Forces",
    desc: "Routine discipline, exam readiness, and confident English communication.",
    icon: Shield,
  },
  {
    title: "Skill & Career Explorer",
    meta: "Classes 8–10 Foundation",
    desc: "Early exposure to real careers, reading habits, and clear communication.",
    icon: Compass,
  },
];

export default function Home() {
  const [isClarityModalOpen, setIsClarityModalOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  return (
    <PublicPageShell>
      {/* 1. Primary Top Banner — Option 1 (uncropped student photo, single H1) */}
      <section className="w-full bg-[#0B1220] border-b border-slate-800">
        <div className="relative w-full overflow-hidden">
          {/* Desktop full-bleed background aligned right so student is never cropped */}
          <Image
            src="/discovery-banner-bg.jpg"
            alt="Student studying with notebook and laptop"
            fill
            sizes="100vw"
            priority
            className="hidden lg:block object-cover object-right pointer-events-none select-none"
          />
          <div className="hidden lg:block pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B1220] via-[#0B1220]/92 via-[50%] to-transparent" />

          {/* Mobile compact photo header (right-aligned uncropped student) */}
          <div className="relative lg:hidden w-full h-36 sm:h-44 overflow-hidden bg-[#0B1220]">
            <Image
              src="/discovery-banner-bg.jpg"
              alt="Student studying with notebook and laptop"
              fill
              sizes="100vw"
              priority
              className="object-cover object-[90%_25%] pointer-events-none select-none"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B1220]/85 via-[#0B1220]/30 to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0B1220] to-transparent" />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 -mt-6 pt-2 lg:mt-0 lg:py-14 lg:min-h-[320px] flex items-center">
            <div className="max-w-2xl space-y-4">
              <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[#F8DE22]">
                Virtual Mentorship
              </p>
              <h1 className="text-[1.95rem] sm:text-4xl lg:text-[2.75rem] font-bold tracking-[-0.028em] text-white leading-[1.1]">
                Guidance beyond the classroom
              </h1>
              <p className="text-sm lg:text-[15px] text-slate-300 leading-relaxed">
                School and YouTube give syllabus - we give direction.
                <br className="hidden lg:inline" />{" "}
                Get a personalized mentor for Boards, Engineering, Medical, Govt Exams &amp; Defence.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 w-fit gap-x-10 gap-y-2.5 pt-0.5 text-xs sm:text-sm text-slate-200">
                <span className="inline-flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#F8DE22] shrink-0" />
                  Dedicated subject experts
                </span>
                <span className="inline-flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#F8DE22] shrink-0" />
                  Weekly virtual meetings
                </span>
                <span className="inline-flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#F8DE22] shrink-0" />
                  Daily study targets
                </span>
                <span className="inline-flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#F8DE22] shrink-0" />
                  Personal doubt clearing
                </span>
              </div>
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => setIsClarityModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#F8DE22] hover:brightness-95 px-5 py-2.5 text-sm font-bold text-slate-950 transition cursor-pointer"
                >
                  Start 7-Day Free Trial
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200 hover:text-white transition"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-400" />
                  Ask on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Student Workspace Preview (no duplicate hero copy or button) */}
      <section className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Clear Workspace Walkthrough */}
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                Inside Your Student Workspace
              </p>

              <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.12] text-slate-950">
                One place for focused preparation
              </h2>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-lg">
                Everything happens in one calm dashboard - no noisy WhatsApp groups, no missed follow-ups, and no confusion about what to study next.
              </p>

              <ul className="space-y-3 pt-1">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Your assigned mentors</p>
                    <p className="text-xs sm:text-sm text-slate-600">
                      See each subject teacher clearly, with private 1-on-1 chat for every subject.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Weekly targets</p>
                    <p className="text-xs sm:text-sm text-slate-600">
                      Small, realistic tasks assigned each week with direct mentor review and streaks.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Virtual meeting schedule</p>
                    <p className="text-xs sm:text-sm text-slate-600">
                      Know your next session date and time so doubts never pile up before exams.
                    </p>
                  </div>
                </li>
              </ul>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/program"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-950 hover:bg-slate-800 px-5 py-2.5 text-sm font-semibold text-white transition"
                >
                  Explore Program
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/pricing"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-5 py-2.5 text-sm font-semibold text-slate-800 transition"
                >
                  View Plans
                </Link>
              </div>
            </div>

            {/* Right: Live Student Workspace Product Preview */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 sm:p-4 shadow-[0_20px_50px_-24px_rgba(15,23,42,0.22)]">
                {/* Browser chrome header */}
                <div className="flex items-center justify-between px-3 py-2 mb-3 rounded-lg bg-white border border-slate-200">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                  </div>
                  <span className="text-[11px] font-medium text-slate-500">
                    OmegaX Student Workspace
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 border border-orange-200 px-2 py-0.5 text-[10px] font-semibold text-orange-700">
                    <Flame className="h-3 w-3" />
                    12d streak
                  </span>
                </div>

                {/* Inner Cards */}
                <div className="space-y-2.5">
                  {/* My Mentors mini card */}
                  <div className="rounded-xl bg-white border border-slate-200 p-3.5">
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        My Assigned Mentors
                      </span>
                      <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                        Private Subject Chats
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="flex items-center gap-2.5 rounded-lg border border-slate-100 bg-slate-50/70 p-2">
                        <div className="relative h-8 w-8 rounded-full overflow-hidden shrink-0 border border-slate-200 bg-slate-900">
                          <Image
                            src="/mentor-vikash.png"
                            alt="Vikash Kumar"
                            fill
                            sizes="32px"
                            className="object-cover object-top scale-125"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900 truncate">
                            Vikash Kumar
                          </p>
                          <p className="text-[10px] text-slate-500 truncate">
                            PCMB • Lead Mentor
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 rounded-lg border border-slate-100 bg-slate-50/70 p-2">
                        <div className="relative h-8 w-8 rounded-full overflow-hidden shrink-0 border border-slate-200">
                          <Image
                            src="/mentor-priyanka.jpg"
                            alt="Priyanka Kumari"
                            fill
                            sizes="32px"
                            className="object-cover object-top"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900 truncate">
                            Priyanka Kumari
                          </p>
                          <p className="text-[10px] text-slate-500 truncate">
                            Arts &amp; GK
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Next Call + Task row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="rounded-xl bg-white border border-slate-200 p-3.5">
                      <div className="flex items-center justify-between text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-1.5">
                        <span>Next Virtual Meeting</span>
                        <Video className="h-3.5 w-3.5 text-slate-400" />
                      </div>
                      <p className="text-xs font-semibold text-slate-900">
                        Weekly Study Review
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Today • 6:30 PM
                      </p>
                    </div>

                    <div className="rounded-xl bg-white border border-slate-200 p-3.5">
                      <div className="flex items-center justify-between text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-1.5">
                        <span>Active Task</span>
                        <span className="inline-flex items-center gap-0.5 text-amber-700 normal-case font-medium">
                          <Clock className="h-3 w-3" />
                          2d left
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        Trigonometry PYQ Set (15)
                      </p>
                      <p className="text-[11px] text-emerald-700 mt-0.5 flex items-center gap-1 font-medium">
                        <CheckCircle2 className="h-3 w-3" />
                        Review guaranteed in 8 hrs
                      </p>
                    </div>
                  </div>

                  {/* Progress bar strip */}
                  <div className="rounded-xl bg-white border border-slate-200 px-3.5 py-3 flex items-center justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between text-[11px] mb-1.5">
                        <span className="font-semibold text-slate-900">
                          Month 1 Progress
                        </span>
                        <span className="text-slate-500 tabular-nums">
                          3 of 4 goals done • 75%
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div className="h-full w-3/4 rounded-full bg-slate-900" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Why OmegaX — High-Trust Comparison Matrix */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-8 sm:mb-10">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
              Why OmegaX
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-[2.1rem] font-bold tracking-[-0.025em] text-slate-950 mt-1.5 leading-tight">
              Talent is everywhere. Right guidance isn&apos;t
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2.5 leading-relaxed">
              Most students don&apos;t fall behind from lack of effort - they fall behind from preparing without a system or someone who tracks them.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white shadow-[0_12px_36px_-24px_rgba(15,23,42,0.18)]">
            {/* Desktop table headers */}
            <div className="hidden md:grid grid-cols-12 border-b border-slate-200 text-[11px] font-bold uppercase tracking-[0.12em]">
              <div className="col-span-2 bg-slate-50/80 px-5 py-3.5 text-slate-400">
                Focus
              </div>
              <div className="col-span-5 bg-slate-50/80 px-6 py-3.5 text-slate-500 border-l border-slate-200/70">
                Without Mentorship
              </div>
              <div className="col-span-5 bg-white px-6 py-3.5 text-slate-950 border-l border-slate-200 border-t-2 border-t-[#F8DE22]">
                With OmegaX
              </div>
            </div>

            {[
              {
                label: "Direction",
                before: "Discovering options after Class 12 is already over",
                after: "Early path clarity before key board and entrance decisions",
              },
              {
                label: "Attention",
                before: "Crowded batches where nobody notices you're stuck",
                after: "Dedicated mentors assigned specifically to your subjects",
              },
              {
                label: "Consistency",
                before: "Study plans that break in days with no follow-up",
                after: "Realistic targets, streak tracking, and weekly virtual reviews",
              },
              {
                label: "Doubts",
                before: "Scattered videos with zero honest feedback on your work",
                after: "Personal doubt clearing with mentor review within 8 hours",
              },
              {
                label: "Exposure",
                before: "Exam cramming alone - no view of real careers or skills",
                after: "Guided by educators and working engineers beyond textbooks",
              },
            ].map((row, idx) => (
              <div
                key={row.label}
                className={`grid grid-cols-1 md:grid-cols-12 ${
                  idx > 0 ? "border-t border-slate-200" : ""
                }`}
              >
                {/* Focus category tag */}
                <div className="md:col-span-2 bg-slate-50/80 px-5 pt-4 pb-1.5 md:py-4.5 flex items-center">
                  <span className="inline-flex items-center rounded-md bg-white border border-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                    {row.label}
                  </span>
                </div>

                {/* Without Mentorship */}
                <div className="md:col-span-5 bg-slate-50/80 px-5 md:px-6 pb-3 md:py-4.5 md:border-l border-slate-200/70 flex flex-col justify-center">
                  <span className="md:hidden text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Without Mentorship
                  </span>
                  <div className="flex items-start gap-2.5 text-sm text-slate-600 leading-snug">
                    <X className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                    <span>{row.before}</span>
                  </div>
                </div>

                {/* With OmegaX */}
                <div className="md:col-span-5 bg-white px-5 md:px-6 pt-3 pb-4 md:py-4.5 border-t md:border-t-0 md:border-l border-slate-200 flex flex-col justify-center">
                  <span className="md:hidden text-[10px] font-bold uppercase tracking-wider text-slate-900 mb-1">
                    With OmegaX
                  </span>
                  <div className="flex items-start gap-2.5 text-sm font-medium text-slate-950 leading-snug">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{row.after}</span>
                  </div>
                </div>
              </div>
            ))}

            {/* Quiet proof bridge */}
            <div className="border-t border-slate-200 bg-slate-50/60 px-5 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm">
              <span className="text-slate-600">
                Not sure if it fits your preparation?
              </span>
              <Link
                href="/mentors"
                className="inline-flex items-center gap-1.5 font-semibold text-slate-950 hover:text-slate-700 transition"
              >
                Meet our mentors
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Who It's For — 6 Mentorship Tracks */}
      <section className="py-12 sm:py-16 bg-slate-50 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                Mentorship Tracks
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 mt-1.5">
                Focused groups for every student goal
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
                Students in the same class and goal prepare together - guided by mentors from their own field.
              </p>
            </div>
            <Link
              href="/program"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:underline shrink-0"
            >
              See full program
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {TRACK_CARDS.map((track) => {
              const Icon = track.icon;
              return (
                <button
                  key={track.title}
                  type="button"
                  onClick={() => setIsClarityModalOpen(true)}
                  className="group text-left rounded-xl border border-slate-200 bg-white p-5 flex flex-col h-full hover:border-slate-300 hover:shadow-sm transition cursor-pointer"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-900 group-hover:bg-[#F8DE22] group-hover:text-slate-950 transition mb-3.5">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-950">
                    {track.title}
                  </h3>
                  <p className="text-xs font-medium text-slate-500 mt-0.5">
                    {track.meta}
                  </p>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed flex-1">
                    {track.desc}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-slate-500 group-hover:text-slate-950 transition">
                    Join free trial
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Weekly Mentorship Rhythm -> /program */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                How It Works
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 mt-1.5">
                A simple, repeatable monthly cycle
              </h2>
            </div>
            <Link
              href="/program"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:underline shrink-0"
            >
              See 1, 3, 6 &amp; 12-month roadmaps
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {TIMELINE_WEEKS.map((week, idx) => (
              <Link
                key={week.title}
                href="/program"
                className="group rounded-xl border border-slate-200 bg-white p-5 hover:border-slate-900 transition flex flex-col justify-between"
              >
                <div>
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-slate-950 text-[#F8DE22] text-xs font-bold tabular-nums mb-4">
                    0{idx + 1}
                  </span>
                  <h3 className="text-base font-semibold text-slate-950">
                    {week.title.replace(/^Week \d+:\s*/, "")}
                  </h3>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                    {week.desc}
                  </p>
                </div>
                <span className="inline-flex items-center justify-between text-xs font-semibold text-slate-500 group-hover:text-slate-950 mt-4 pt-3 border-t border-slate-100">
                  <span>Week {idx + 1}</span>
                  <span className="inline-flex items-center gap-1">
                    See program
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Meet Our Mentors — Clean Faculty Grid -> /mentors */}
      <section className="py-12 sm:py-16 bg-slate-50 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                Faculty &amp; Mentors
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 mt-1.5">
                Learn from educators and working engineers
              </h2>
            </div>
            <Link
              href="/mentors"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:underline shrink-0"
            >
              View full mentor profiles
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {MENTORS.map((mentor) => (
              <Link
                key={mentor.name}
                href="/mentors"
                className="group rounded-xl border border-slate-200 bg-white overflow-hidden hover:border-slate-300 hover:shadow-md transition flex flex-col"
              >
                <div
                  className={`relative aspect-[4/4.3] w-full overflow-hidden ${
                    mentor.cutout
                      ? "bg-[radial-gradient(circle_at_50%_30%,#1e293b,#0f172a_78%)]"
                      : "bg-slate-100"
                  }`}
                >
                  <Image
                    src={mentor.photo}
                    alt={mentor.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
                    className={`${mentor.imageClass} transition-transform duration-300 pointer-events-none`}
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-950 flex items-center gap-1">
                      <span className="truncate">{mentor.name}</span>
                      <BadgeCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                    </h3>
                    <p className="text-xs font-medium text-slate-600 mt-0.5 truncate">
                      {mentor.role}
                    </p>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-1">
                    <p className="text-[11px] font-medium text-slate-700">
                      {MENTOR_HIGHLIGHTS[mentor.name]}
                    </p>
                    <p className="text-[11px] text-slate-400 flex items-center gap-1">
                      <MapPin className="h-3 w-3 shrink-0" />
                      <span className="truncate">{mentor.location}</span>
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Stripe-Tier Pricing Grid -> /pricing */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                Simple Pricing
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 mt-1.5">
                Accessible plans built for Indian families
              </h2>
            </div>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:underline shrink-0"
            >
              Compare all features &amp; pause rules
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PRICING_PLANS.map((plan) => (
              <div
                key={plan.id}
                className={`rounded-2xl p-5 sm:p-6 flex flex-col justify-between transition ${
                  plan.featured
                    ? "bg-white border-2 border-slate-950 shadow-md"
                    : "bg-white border border-slate-200 hover:border-slate-300"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3 min-h-[22px]">
                    <h3 className="text-base font-bold text-slate-950">
                      {plan.name}
                    </h3>
                    {plan.badge && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide ${
                          plan.featured
                            ? "bg-slate-950 text-white"
                            : "bg-[#FEF9C3] border border-[#FACC15] text-slate-900"
                        }`}
                      >
                        {plan.badge}
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold tracking-tight text-slate-950 tabular-nums">
                      {plan.price}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      {plan.period}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-emerald-700 mt-1">
                    {plan.sublabel}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5 min-h-[16px]">
                    {plan.extraNote ?? ""}
                  </p>

                  <ul className="space-y-2 my-5 pt-4 border-t border-slate-100 text-[13px] text-slate-700">
                    {plan.features.slice(0, 4).map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/pricing"
                  className={`block w-full text-center rounded-lg py-2.5 text-sm font-semibold transition ${
                    plan.featured
                      ? "bg-slate-950 text-white hover:bg-slate-800"
                      : "bg-slate-100 text-slate-900 hover:bg-slate-200"
                  }`}
                >
                  View Plan Details
                </Link>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              7-day refund or mentor switch
            </span>
            <span>14-day upgrade credit</span>
            <span>7–30 day exam pause buffer</span>
            <span>Direct UPI • Zero hidden fees</span>
          </div>
        </div>
      </section>

      {/* 8. Quick FAQs */}
      <section className="py-12 sm:py-16 bg-slate-50 border-t border-slate-200/80">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                FAQ
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 mt-1">
                Common questions
              </h2>
            </div>
            <Link
              href="/pricing#faq"
              className="text-xs sm:text-sm font-semibold text-slate-900 hover:underline shrink-0"
            >
              View all →
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-200">
            {FAQ_ITEMS.slice(0, 3).map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="text-sm sm:text-[15px] font-semibold text-slate-900">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-slate-900" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="px-5 pb-4 text-sm text-slate-600 leading-relaxed">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. Clean Final Conversion Section */}
      <section className="py-12 sm:py-16 bg-white border-t border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-950">
            Start with clarity, not guesswork.
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-3 max-w-xl mx-auto">
            Book a free Discovery Week orientation and talk to our mentorship team before choosing a plan.
          </p>
          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/contact"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-slate-950 hover:bg-slate-800 px-6 py-3 text-sm font-semibold text-white transition"
            >
              Book Free Clarity Session
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-5 py-3 text-sm font-semibold text-slate-800 transition"
            >
              <MessageCircle className="h-4 w-4 text-emerald-600" />
              WhatsApp: {CONTACT_PHONE}
            </a>
            <a
              href={TEL_URL}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-950 px-2 py-2"
            >
              <Phone className="h-4 w-4" />
              Call us
            </a>
          </div>
        </div>
      </section>

      <ClaritySessionModal
        open={isClarityModalOpen}
        onClose={() => setIsClarityModalOpen(false)}
      />
    </PublicPageShell>
  );
}
