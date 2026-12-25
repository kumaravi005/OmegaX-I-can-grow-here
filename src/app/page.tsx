"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Calendar, ChevronDown, ChevronRight, Info, LogIn, Phone, Tag, Users } from "lucide-react";
import { ClaritySessionModal } from "@/frontend/components/ClaritySessionModal";

export default function Home() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeWeek, setActiveWeek] = useState(0);
  const [mobileInlineWeek, setMobileInlineWeek] = useState<number | null>(null);
  const [isClarityModalOpen, setIsClarityModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string>("");
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  useEffect(() => {
    const sectionIds = ["about", "journey", "mentors", "pricing", "cta"];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.3, 0.6] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  function openClarityModal(plan: string | null = null) {
    setSelectedPlan(plan);
    setIsClarityModalOpen(true);
  }

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isMobileMenuOpen]);

  const timelineWeeks = [
    {
      title: "Week 1: Global Session",
      desc: "All mentors + all students together.",
      details: "An inspiring kickoff session where you connect with our global network of students and leaders. We lay out the month's vision, explore emerging career landscapes, and engage in high-energy interactive Q&As.",
      metrics: { type: "Collaboration", value: "Global", progress: 100 },
      color: "#03AED2",
      glowColor: "rgba(3, 174, 210, 0.4)",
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
      ]
    },
    {
      title: "Week 2: 1-on-1 Deep Dive",
      desc: "Personal check-in with primary mentor.",
      details: "A private coaching session to diagnose your unique roadblocks, map personalized goals, and set up your habit loops. Your primary mentor helps you overcome specific doubts and optimize your daily routine.",
      metrics: { type: "Personalization", value: "Direct", progress: 95 },
      color: "#F8DE22",
      glowColor: "rgba(248, 222, 34, 0.4)",
      nodes: [
        { label: "Primary Mentor", role: "expert", x: 30, y: 50 },
        { label: "You", role: "student-active", x: 70, y: 50 },
      ],
      connections: [
        { from: 0, to: 1 }
      ]
    },
    {
      title: "Week 3: Group Focus",
      desc: "Small groups of 5-10 students.",
      details: "Deep-dive workshops in micro-cohorts of peers with similar goals. Facilitated by a specialist mentor, you collaborate on mini-projects, pitch ideas, and practice public speaking in a supportive environment.",
      metrics: { type: "Peer Synergy", value: "Micro-Cohort", progress: 85 },
      color: "#F45B26",
      glowColor: "rgba(244, 91, 38, 0.4)",
      nodes: [
        { label: "Specialist", role: "expert", x: 50, y: 50 },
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
      ]
    },
    {
      title: "Week 4: 1-on-1 Review",
      desc: "Month review and next steps.",
      details: "Analyze your progress tracking system, celebrate consistency, and review submissions. You receive comprehensive feedback and align on your tailored roadmap for the upcoming cycle.",
      metrics: { type: "Accountability", value: "Roadmap Out", progress: 100 },
      color: "#D12052",
      glowColor: "rgba(209, 32, 82, 0.4)",
      nodes: [
        { label: "Primary Mentor", role: "expert", x: 30, y: 35 },
        { label: "You (Review)", role: "student-active", x: 70, y: 35 },
        { label: "Roadmap Map", role: "target", x: 50, y: 75 },
      ],
      connections: [
        { from: 0, to: 2 },
        { from: 1, to: 2 },
      ]
    }
  ];

  const visualizerCard = (
    <div
      className="glass-panel p-3.5 sm:p-5 rounded-2xl min-h-[290px] sm:min-h-[340px] flex flex-col justify-between relative overflow-hidden transition-all duration-500"
      style={{
        borderColor: `${timelineWeeks[activeWeek].color}40`,
        boxShadow: `0 0 40px -15px ${timelineWeeks[activeWeek].color}30`
      }}
    >
      {/* Decorative background grid */}
      <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.02)_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none"></div>

      {/* Dynamic Graphic Top Header */}
      <div className="relative z-10 flex items-center justify-between border-b border-white/5 pb-2.5">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">Timeline Visualizer</span>
        <span
          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
          style={{
            backgroundColor: `${timelineWeeks[activeWeek].color}1a`,
            color: timelineWeeks[activeWeek].color
          }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full animate-ping"
            style={{ backgroundColor: timelineWeeks[activeWeek].color }}
          ></span>
          Interactive Demo
        </span>
      </div>

      {/* Graphic Visual Representation Box */}
      <div className="relative z-10 my-3 flex-1 min-h-[160px] sm:min-h-[185px] rounded-xl bg-zinc-950/60 border border-white/5 flex items-center justify-center p-2">

        {/* SVG Interactive Node Visualizer */}
        <svg className="w-full h-full max-h-[170px] sm:max-h-[195px] select-none" viewBox="0 0 100 100">
          {/* Connection lines */}
          {timelineWeeks[activeWeek].connections.map((conn, idx) => {
            const fromNode = timelineWeeks[activeWeek].nodes[conn.from];
            const toNode = timelineWeeks[activeWeek].nodes[conn.to];
            if (!fromNode || !toNode) return null;
            return (
              <line
                key={idx}
                x1={fromNode.x}
                y1={fromNode.y}
                x2={toNode.x}
                y2={toNode.y}
                stroke={timelineWeeks[activeWeek].color}
                strokeOpacity="0.4"
                strokeWidth="1.2"
                strokeDasharray={idx % 2 === 0 ? "3,3" : "none"}
                className="animate-[dash_10s_linear_infinite]"
              />
            );
          })}

          {/* Display Nodes */}
          {timelineWeeks[activeWeek].nodes.map((node, idx) => {
            const isStudentActive = node.role === "student-active";
            const isExpert = node.role === "expert";
            const isTarget = node.role === "target";

            let fillColor = "rgb(39, 39, 42)"; // zinc-800
            let strokeColor = "rgb(113, 113, 122)"; // zinc-500
            let radius = 4;
            const textOffset = 6;

            if (isStudentActive) {
              fillColor = timelineWeeks[activeWeek].color;
              strokeColor = "#ffffff";
              radius = 5.5;
            } else if (isExpert) {
              fillColor = "#ffffff";
              strokeColor = timelineWeeks[activeWeek].color;
              radius = 6.5;
            } else if (isTarget) {
              fillColor = timelineWeeks[activeWeek].color;
              strokeColor = timelineWeeks[activeWeek].color;
              radius = 5.5;
            }

            return (
              <g key={idx} className="cursor-help">
                {/* Outer glow ring for active node */}
                {(isStudentActive || isExpert) && (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={radius + 3.5}
                    fill={timelineWeeks[activeWeek].color}
                    fillOpacity="0.15"
                    className="animate-ping"
                  />
                )}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={radius}
                  fill={fillColor}
                  stroke={strokeColor}
                  strokeWidth="1.5"
                  className="transition-all duration-300"
                />
                <text
                  x={node.x}
                  y={node.y + radius + textOffset}
                  className="fill-zinc-300 font-bold text-[4px]"
                  textAnchor="middle"
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Dynamic Graphic Details Description */}
      <div className="relative z-10 border-t border-white/5 pt-2.5">
        <p
          className="text-sm font-bold mb-1"
          style={{ color: timelineWeeks[activeWeek].color }}
        >
          {timelineWeeks[activeWeek].title}
        </p>
        <p className="text-zinc-400 text-xs sm:text-[13px] leading-relaxed mb-2.5">{timelineWeeks[activeWeek].details}</p>

        {/* Progress Bar / Metric Badge */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 bg-white/[0.02] border border-white/5 rounded-xl px-3 py-2">
          <span className="text-xs text-zinc-400 font-semibold">{timelineWeeks[activeWeek].metrics.type}: <strong className="text-zinc-100">{timelineWeeks[activeWeek].metrics.value}</strong></span>
          <div className="flex items-center gap-2 w-full sm:w-32">
            <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-1000 ease-out"
                style={{
                  width: `${timelineWeeks[activeWeek].metrics.progress}%`,
                  backgroundColor: timelineWeeks[activeWeek].color
                }}
              />
            </div>
            <span className="text-[10px] text-zinc-500 font-bold shrink-0">{timelineWeeks[activeWeek].metrics.progress}%</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col min-h-screen bg-[#060608] text-zinc-100 selection:bg-[#03AED2]/30 overflow-x-hidden w-full max-w-full relative">
      {/* Background glowing gradients styled with our custom color palette */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-[#03AED2]/5 rounded-full blur-[150px] pointer-events-none -z-20"></div>
      <div className="absolute top-[120vh] right-1/4 w-[600px] h-[600px] bg-[#F45B26]/5 rounded-full blur-[180px] pointer-events-none -z-20"></div>
      <div className="absolute bottom-0 left-1/3 w-[700px] h-[700px] bg-[#D12052]/5 rounded-full blur-[200px] pointer-events-none -z-20"></div>

      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-[#F8DE22] border-b border-[#060608]/10 shadow-[0_2px_16px_-4px_rgba(248,222,34,0.22)] transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 h-14 sm:h-16 md:h-20 flex items-center justify-between">
          <Link href="/" className="inline-flex flex-col items-center w-fit leading-none">
            <span className="text-[24px] sm:text-[28px] font-black tracking-tighter text-[#060608] leading-[0.95] whitespace-nowrap">
              Omega<span className="text-[#D12052]">X</span>
            </span>
            <span className="text-[6.5px] sm:text-[7.5px] font-semibold uppercase tracking-[0.12em] text-[#060608]/80 mt-[5px] whitespace-nowrap">
              Look Beyond Limits
            </span>
          </Link>

          {/* Desktop Menu + Sign In (aligned right with clear visual hierarchy) */}
          <div className="hidden md:flex items-center gap-3">
            <nav className="flex items-center gap-1" aria-label="Main navigation">
              {[
                { id: "about", label: "About" },
                { id: "journey", label: "Program" },
                { id: "mentors", label: "Mentors" },
                { id: "pricing", label: "Pricing" },
                { id: "cta", label: "Contact" },
              ].map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <Link
                    key={item.id}
                    href={`#${item.id}`}
                    className={`px-3.5 py-2 rounded-full text-[13.5px] font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#060608]/40 ${
                      isActive
                        ? "bg-[#060608]/10 text-[#060608]"
                        : "text-[#060608]/75 hover:bg-[#060608]/[0.07] hover:text-[#060608]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <span className="h-5 w-px bg-[#060608]/15 mx-1.5" aria-hidden="true" />

            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 bg-[#060608] text-white hover:bg-[#1a1a22] px-5 py-2 rounded-full text-[13.5px] font-bold tracking-[-0.01em] transition-all duration-200 hover:-translate-y-[1px] active:translate-y-0 active:scale-[0.98] shadow-[0_4px_12px_rgba(6,6,8,0.2)] hover:shadow-[0_6px_16px_rgba(6,6,8,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#060608]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8DE22]"
            >
              <LogIn className="h-3.5 w-3.5 text-[#F8DE22]" />
              Sign In
            </Link>
          </div>

          {/* Mobile Menu Button (Hamburger) */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 text-[#060608] hover:opacity-75 transition-opacity duration-200 z-50 focus:outline-none"
            aria-label="Toggle navigation menu"
          >
            {isMobileMenuOpen ? (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile Menu Backdrop (tap outside to close) */}
        {isMobileMenuOpen && (
          <div
            className="md:hidden fixed inset-0 top-14 sm:top-16 z-40 bg-black/55 backdrop-blur-[2px]"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Mobile Compact Dropdown Card */}
        <div
          className={`md:hidden fixed top-[64px] sm:top-[72px] right-4 z-50 w-60 max-w-[calc(100vw-2rem)] rounded-2xl bg-[#0b0b10]/95 backdrop-blur-xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.75)] transition-all duration-200 origin-top-right ${
            isMobileMenuOpen
              ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
              : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
          }`}
        >
          <nav className="flex flex-col p-2" aria-label="Mobile navigation">
            {[
              { href: "#about", label: "About", icon: Info },
              { href: "#journey", label: "Program", icon: Calendar },
              { href: "#mentors", label: "Mentors", icon: Users },
              { href: "#pricing", label: "Pricing", icon: Tag },
              { href: "#cta", label: "Contact", icon: Phone },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-200 hover:bg-white/[0.08] hover:text-white active:scale-[0.98] transition"
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 text-zinc-500 group-hover:text-[#F8DE22] transition-colors" />
                    {item.label}
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 text-zinc-600 group-hover:text-zinc-300 transition-colors" />
                </Link>
              );
            })}

            <div className="my-1.5 mx-2 border-t border-white/10" />

            <Link
              href="/login"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-bold text-[#F8DE22] hover:bg-[#F8DE22]/10 active:scale-[0.98] transition"
            >
              <span className="flex items-center gap-3">
                <LogIn className="h-4 w-4" />
                Sign In
              </span>
              <ChevronRight className="h-3.5 w-3.5 opacity-70" />
            </Link>
          </nav>
        </div>
      </nav>

      <main className="flex-1 pt-14 sm:pt-16 md:pt-20">
        {/* Discovery Week Promotional Banner (top, directly below navbar) */}
        <section className="w-full">
          <div className="relative w-full overflow-hidden border-b border-white/10 bg-[#0b0b0d]">
            {/* Mobile-only compact row: Hook on left + Student image on right */}
            <div className="relative lg:hidden w-full h-40 sm:h-48 overflow-hidden bg-[#0b0b0d]">
              <Image
                src="/discovery-banner-bg.jpg"
                alt="Indian student studying with notebook and laptop"
                fill
                sizes="100vw"
                priority
                className="object-cover object-[96%_22%] pointer-events-none select-none"
              />
              {/* Left-side gradient scrim so left-aligned text pops cleanly while student stays bright on right */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#060608] via-[#060608]/85 via-[48%] to-transparent" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#0b0b0d] to-transparent" />

              <div className="relative z-10 h-full flex flex-col justify-center pl-4 pr-[42%] sm:pl-6 sm:pr-[38%]">
                <p className="text-[13px] sm:text-base font-bold text-white leading-tight">
                  Career Confusion Hai?
                  <br />
                  Ab Sahi Direction Lo!
                </p>
                <p className="text-lg sm:text-2xl font-black tracking-tight text-[#F8DE22] mt-1 leading-none">
                  DISCOVERY WEEK
                </p>
              </div>
            </div>

            {/* Desktop-only full-bleed background image */}
            <Image
              src="/discovery-banner-bg.jpg"
              alt="Indian student studying with notebook and laptop"
              fill
              sizes="100vw"
              priority
              className="hidden lg:block object-cover object-right pointer-events-none select-none"
            />
            {/* Desktop readability scrim */}
            <div className="hidden lg:block pointer-events-none absolute inset-0 bg-gradient-to-r from-[#060608]/80 via-[#060608]/45 to-transparent" />

            <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-4 items-center px-5 pb-6 pt-3 sm:px-8 sm:pb-7 lg:px-10 lg:py-9 lg:min-h-[260px]">
              {/* Left Zone: Hook (desktop only; mobile renders in the top row alongside student image) */}
              <div className="hidden lg:block lg:col-span-4 text-center">
                <p className="text-[22px] font-bold text-white leading-snug">
                  Career Confusion Hai?
                  <br />
                  Ab Sahi Direction Lo!
                </p>
                <p className="text-[38px] font-black tracking-tight text-[#F8DE22] mt-2 leading-none whitespace-nowrap">
                  DISCOVERY WEEK
                </p>
              </div>

              {/* Center Zone: 2x2 Feature Grid + CTA */}
              <div className="lg:col-span-5 flex flex-col items-center">
                <div className="grid grid-cols-2 w-full max-w-md border-white/20">
                  <div className="px-3 py-2.5 text-center border-b border-r border-dashed border-white/20">
                    <p className="text-xs sm:text-[13px] font-bold text-white leading-snug">
                      1-on-1 Personal
                      <br />
                      Mentor
                    </p>
                  </div>
                  <div className="px-3 py-2.5 text-center border-b border-dashed border-white/20">
                    <p className="text-xs sm:text-[13px] font-bold text-white leading-snug">
                      7-Day Guided
                      <br />
                      Habit Loop
                    </p>
                  </div>
                  <div className="px-3 py-2.5 text-center border-r border-dashed border-white/20">
                    <p className="text-xs sm:text-[13px] font-bold text-white leading-snug">
                      8-Hour Review
                      <br />
                      Support
                    </p>
                  </div>
                  <div className="px-3 py-2.5 text-center">
                    <p className="text-xs sm:text-[13px] font-bold text-white leading-snug">
                      Career Clarity
                      <br />
                      Session
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsClarityModalOpen(true)}
                  className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] hover:brightness-110 px-7 py-2.5 text-sm font-extrabold text-white shadow-[0_8px_22px_-6px_rgba(244,91,38,0.55)] transition hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
                >
                  Join Free Now
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {/* Right Zone: Open space letting the student photo shine */}
              <div className="hidden lg:block lg:col-span-3" aria-hidden="true" />
            </div>
          </div>
        </section>

        {/* Hero + Problem Combined — Single Clear Statement */}
        <section id="problem" className="relative overflow-hidden py-10 sm:py-12 lg:py-14">
          <div className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_55%_60%_at_50%_30%,#000_25%,transparent_100%)]" />
            <div className="absolute top-12 left-1/2 -translate-x-1/2 h-[280px] w-[520px] rounded-full bg-[#F45B26]/10 blur-[120px]" />
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
            <div className="max-w-3xl lg:max-w-5xl mx-auto text-center mb-8 sm:mb-10">
              <h1 className="text-[2rem] sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-[-0.035em] leading-[1.08] text-white mb-4 lg:whitespace-nowrap">
                Build a Future{" "}
                <br className="lg:hidden" />
                <span className="text-transparent bg-clip-text bg-[linear-gradient(90deg,#F8DE22_0%,#F45B26_50%,#D12052_100%)]">
                  Without Limits
                </span>
              </h1>

              <p className="text-sm sm:text-base md:text-lg text-zinc-400 leading-relaxed max-w-2xl mx-auto text-balance">
                Talent exists everywhere — guidance doesn&apos;t. OmegaX closes the gap for small-town students with 1-on-1 mentorship and real accountability.
              </p>
            </div>

            <div className="max-w-4xl mx-auto border-t border-white/10">
              {/* Desktop Column Headers */}
              <div className="hidden md:grid grid-cols-2 py-3.5 text-[11px] font-bold uppercase tracking-[0.14em] border-b border-white/10">
                <span className="text-zinc-500">Without Guidance</span>
                <span className="text-[#F8DE22] pl-8 border-l border-white/10">With OmegaX</span>
              </div>

              {[
                {
                  before: "Discovering career opportunities too late",
                  after: "Early discovery of future careers",
                },
                {
                  before: "Low technology exposure and confidence",
                  after: "1-on-1 personalized mentorship",
                },
                {
                  before: "Lack of structured accountability",
                  after: "Task-based accountability systems",
                },
              ].map((row, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 md:grid-cols-2 border-b border-white/10 py-5 md:py-6 gap-2 md:gap-0 items-center"
                >
                  <p className="text-sm sm:text-base text-zinc-500 line-through decoration-zinc-700 md:pr-8">
                    {row.before}
                  </p>
                  <p className="text-base sm:text-lg font-semibold text-white md:pl-8 md:border-l md:border-white/10 flex items-center gap-2.5">
                    <span className="text-[#F8DE22] text-sm shrink-0">→</span>
                    <span>{row.after}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="ecosystem" className="py-8 sm:py-12 md:py-14 bg-[#09090c] border-y border-white/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold mb-6 sm:mb-8 text-center tracking-tight">How the Ecosystem Works</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10 max-w-5xl mx-auto">
              {[
                {
                  step: "01",
                  title: "Discovery Week",
                  desc: "A 7-day observation period understanding your communication, curiosity, and daily discipline.",
                },
                {
                  step: "02",
                  title: "Mentor Matching",
                  desc: "You are paired with a primary mentor whose background fits your goals and learning pace.",
                },
                {
                  step: "03",
                  title: "The Habit Loop",
                  desc: "Weekly tasks are assigned, you execute and submit progress, and your mentor reviews within 8 hours.",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="border-t border-white/15 pt-5 transition-colors duration-200 hover:border-[#F8DE22]/60"
                >
                  <h3 className="text-lg sm:text-xl font-extrabold text-[#F8DE22] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-zinc-400 leading-relaxed text-sm sm:text-[15px]">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Mentorship Structure (Interactive Timeline with dynamic week colors) */}
        <section id="journey" className="py-8 sm:py-12 md:py-14 relative overflow-hidden">
          <div className="absolute top-1/2 left-0 w-[400px] h-[400px] bg-[#03AED2]/5 rounded-full blur-[120px] -z-10 pointer-events-none"></div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">

              {/* Left Side: Steps and Text */}
              <div className="lg:col-span-5">
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold mb-6 tracking-tight">4-Week Mentorship Cycle</h2>
                <p className="text-base sm:text-lg md:text-xl text-zinc-400 mb-8 sm:mb-10 leading-relaxed">
                  A highly structured cycle designed to maximize personal growth without overwhelming the student. Click a week to explore.
                </p>

                <div className="space-y-4">
                  {timelineWeeks.map((item, i) => {
                    const isActive = activeWeek === i;
                    return (
                      <div key={i} className="space-y-3">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveWeek(i);
                            setMobileInlineWeek(i);
                          }}
                          className={`w-full text-left p-4 sm:p-5 rounded-2xl border transition-all duration-300 flex gap-4 cursor-pointer focus:outline-none`}
                          style={{
                            borderColor: isActive ? item.color : "rgba(255, 255, 255, 0.05)",
                            backgroundColor: isActive ? `${item.color}0a` : "rgba(255, 255, 255, 0.02)"
                          }}
                        >
                          <div
                            className="w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center font-bold shrink-0 text-sm sm:text-base transition-all duration-300"
                            style={{
                              backgroundColor: isActive ? item.color : "rgba(255, 255, 255, 0.05)",
                              color: isActive ? "#060608" : "#a1a1aa",
                              boxShadow: isActive ? `0 0 20px -2px ${item.color}` : "none"
                            }}
                          >
                            W{i + 1}
                          </div>
                          <div>
                            <h4
                              className="font-bold text-base sm:text-lg transition-colors duration-300"
                              style={{ color: isActive ? item.color : "#e4e4e7" }}
                            >
                              {item.title}
                            </h4>
                            <p className="text-xs sm:text-sm text-zinc-400 mt-1">{item.desc}</p>
                          </div>
                        </button>
                        {mobileInlineWeek === i && (
                          <div className="lg:hidden">{visualizerCard}</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Side: Interactive Visualizer (Always shown on desktop; shown below list on mobile until a week is tapped) */}
              <div
                className={
                  mobileInlineWeek === null
                    ? "lg:col-span-7"
                    : "hidden lg:block lg:col-span-7"
                }
              >
                {visualizerCard}
              </div>

            </div>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="py-10 sm:py-12 md:py-14 border-t border-white/5">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 md:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-7">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#F8DE22] mb-3">
                  About OmegaX
                </p>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white mb-4 leading-tight">
                  Built so small-town students don&apos;t figure out the future alone.
                </h2>
                <p className="text-sm sm:text-base text-zinc-400 leading-relaxed mb-4">
                  Most students in tier-2 and tier-3 towns never lack intelligence or hard work — they lack someone who has walked the path ahead of them. OmegaX pairs every student with a real mentor, weekly habits, and honest feedback within 8 hours.
                </p>
                <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                  Our promise is simple: build clarity early, stay consistent every week, and <strong className="text-white">look beyond limits</strong>.
                </p>
              </div>

              <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-white/10 pt-6 lg:pt-0 lg:pl-10 space-y-5">
                {[
                  { value: "Class 8–12", label: "Focused on the years where career direction matters most" },
                  { value: "CBSE & BSEB", label: "Built around Indian school students and parent expectations" },
                  { value: "1-on-1 Guided", label: "Personal mentor, habit loop, and 8-hour review support" },
                ].map((stat) => (
                  <div key={stat.value} className="border-b border-white/10 pb-4 last:border-b-0 last:pb-0">
                    <p className="text-xl font-extrabold text-[#F8DE22]">{stat.value}</p>
                    <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Meet Our Mentors Section */}
        <section id="mentors" className="py-8 sm:py-12 md:py-14 bg-[#09090c] border-y border-white/5 relative overflow-hidden">
          {/* Glowing blobs in background styled with our custom color palette */}
          <div className="absolute top-1/4 left-10 w-96 h-96 bg-[#03AED2]/5 rounded-full blur-[100px] -z-10 pointer-events-none"></div>
          <div className="absolute bottom-1/4 right-10 w-96 h-96 bg-[#D12052]/5 rounded-full blur-[100px] -z-10 pointer-events-none"></div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold mb-4 tracking-tight">Meet Our Mentors</h2>
              <p className="text-base sm:text-lg md:text-xl text-zinc-400 max-w-3xl mx-auto leading-relaxed">
                Empowering you with guidance from professionals who traversed the same path from small towns to premier tech and creative capitals.
              </p>
            </div>

            <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6">
              {[
                {
                  name: "Vikash Kumar",
                  role: "PCMB Expert",
                  location: "Samastipur, Bihar",
                  bio: "6 years of teaching experience in Physics, Chemistry, Maths, and Biology. Mentored 100+ topper students with clear concepts and disciplined exam prep.",
                  photo: "/mentor-vikash.png",
                  color: "#03AED2",
                  cutout: true,
                  imageClass: "object-cover object-[50%_10%] scale-[1.16] group-hover:scale-[1.2]"
                },
                {
                  name: "Priyanka Kumari",
                  role: "Arts Expert",
                  location: "Samastipur, Bihar",
                  bio: "4 years of teaching experience in Arts. Cleared multiple general competition exams. Helps students build simple study habits and clear exam strategy.",
                  photo: "/mentor-priyanka.jpg",
                  color: "#F8DE22",
                  cutout: false,
                  imageClass: "object-cover object-top group-hover:scale-[1.03]"
                },
                {
                  name: "Avinash Kumar",
                  role: "AI/ML Engineer",
                  location: "Samastipur, Bihar",
                  bio: "3 years of teaching and 2 years of tech industry experience. Helps students build coding skills, tech clarity, and strong problem-solving habits.",
                  photo: "/mentor-avinash.jpg",
                  color: "#F45B26",
                  cutout: false,
                  imageClass: "object-cover object-[50%_35%] group-hover:scale-[1.03]"
                },
                {
                  name: "Dheeraj Kumar",
                  role: "Data Engineer",
                  location: "Hyderabad, Telangana",
                  bio: "Guides students exploring data, analytics, and modern engineering careers with strong fundamentals and practical direction.",
                  photo: "/mentor-dheeraj.jpg",
                  color: "#D12052",
                  cutout: false,
                  imageClass: "object-cover object-[50%_18%] group-hover:scale-[1.03]"
                },
                {
                  name: "Sabyasachi Panda",
                  role: "Software Engineer",
                  location: "Baleswar, Odisha",
                  bio: "Helps students learn core programming, build real-world projects, and plan their path into software engineering.",
                  photo: "/mentor-sabyasachi.jpg",
                  color: "#03AED2",
                  cutout: false,
                  imageClass: "object-cover object-[50%_26%] scale-[1.38] group-hover:scale-[1.42]"
                }
              ].map((mentor, i) => {
                const isReversed = i % 2 === 0;
                return (
                  <div
                    key={mentor.name}
                    className={`glass-panel rounded-2xl sm:rounded-3xl flex items-stretch relative overflow-hidden group transition-all duration-300 hover:bg-white/[0.03] ${
                      isReversed ? "flex-row-reverse" : "flex-row"
                    }`}
                    style={{
                      borderColor: `${mentor.color}30`,
                      boxShadow: `0 0 30px -18px ${mentor.color}28`
                    }}
                  >
                    {/* Subtle colored accent glow */}
                    <div
                      className={`absolute -top-12 ${isReversed ? "-left-12" : "-right-12"} w-32 h-32 rounded-full blur-[50px] opacity-20 pointer-events-none`}
                      style={{ backgroundColor: mentor.color }}
                    />

                    {/* Photo Column — Full-Bleed Flush to Card Edge */}
                    <div
                      className={`relative z-10 w-[40%] sm:w-[220px] md:w-[245px] min-h-[210px] sm:min-h-[265px] shrink-0 overflow-hidden ${
                        mentor.cutout
                          ? "bg-[radial-gradient(circle_at_50%_30%,rgba(3,174,210,0.22),#0e1118_78%)]"
                          : ""
                      }`}
                    >
                      <Image
                        src={mentor.photo}
                        alt={mentor.name}
                        fill
                        sizes="(max-width: 640px) 40vw, (max-width: 768px) 220px, 245px"
                        className={`${mentor.imageClass} transition-transform duration-300 pointer-events-none`}
                      />
                    </div>

                    {/* Text Column */}
                    <div className="relative z-10 flex-1 min-w-0 text-left flex flex-col justify-center p-4 sm:p-7">
                      <h3 className="text-lg sm:text-2xl font-extrabold text-white leading-tight mb-1">
                        {mentor.name}
                      </h3>

                      <p
                        className="text-xs sm:text-sm font-semibold tracking-wide mb-2.5"
                        style={{ color: mentor.color }}
                      >
                        {mentor.role}
                      </p>

                      <p className="text-zinc-400 text-xs sm:text-sm md:text-[15px] leading-relaxed">
                        {mentor.bio}
                      </p>

                      {mentor.location && (
                        <div className="flex items-center gap-1.5 text-zinc-400 text-[11px] sm:text-xs mt-2.5">
                          <svg className="w-3.5 h-3.5 text-zinc-500 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                          </svg>
                          <span className="truncate">
                            {mentor.location.includes("now at ") ? (
                              <>
                                {mentor.location.split(',')[0]} <span className="text-zinc-500">→</span>{" "}
                                <strong className="text-zinc-200">{mentor.location.split(',')[1].replace('now at ', '').trim()}</strong>
                              </>
                            ) : (
                              mentor.location
                            )}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="py-8 sm:py-12 md:py-14">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8 text-center">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold mb-3 tracking-tight">Invest in Your Future</h2>
            <p className="text-base sm:text-lg text-zinc-400 mb-8 sm:mb-12">Simple, transparent pricing designed to be accessible.</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {[
                {
                  name: "1-Month Starter",
                  price: "₹599",
                  period: "/ month",
                  sublabel: "Try structured mentorship",
                  badge: null,
                  featured: false,
                  accent: "#F8DE22",
                  features: [
                    "Dedicated Primary Mentor",
                    "Task & Tracking System",
                    "Weekly Live Sessions",
                    "Community Access",
                  ],
                },
                {
                  name: "3-Month Growth Pass",
                  price: "₹1499",
                  period: "/ 3 months",
                  sublabel: "₹499/mo • Save 17%",
                  badge: "MOST POPULAR",
                  featured: true,
                  accent: "#03AED2",
                  features: [
                    "Dedicated Primary Mentor",
                    "Full Task & Tracking System",
                    "Weekly Live Sessions",
                    "Exclusive Community Access",
                    "Monthly 1-on-1 Roadmap Review",
                  ],
                },
                {
                  name: "6-Month Transformation",
                  price: "₹2499",
                  period: "/ 6 months",
                  sublabel: "₹416/mo • Save 30%",
                  badge: "BEST VALUE",
                  featured: false,
                  accent: "#F45B26",
                  features: [
                    "Everything in Growth Pass",
                    "Priority Mentor Review SLA",
                    "Career Clarity Deep Dives",
                    "Parent Progress Summaries",
                    "OmegaX Completion Badge",
                  ],
                },
              ].map((plan) => (
                <div
                  key={plan.name}
                  className={`glass-panel p-6 sm:p-7 rounded-3xl relative overflow-hidden flex flex-col justify-between text-left transition-all duration-300 ${
                    plan.featured
                      ? "border-[#03AED2]/45 shadow-[0_0_40px_-15px_rgba(3,174,210,0.35)] md:scale-[1.03]"
                      : "border-white/10 hover:border-white/25"
                  }`}
                >
                  {plan.featured && (
                    <div className="absolute top-0 left-0 w-full h-[3px] bg-[linear-gradient(90deg,#F8DE22_0%,#F45B26_50%,#D12052_100%)]" />
                  )}

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4 min-h-[26px]">
                      <h3 className="text-xl font-extrabold text-white">{plan.name}</h3>
                      {plan.badge && (
                        <span
                          className="shrink-0 px-2.5 py-1 rounded-full text-[10px] font-black tracking-wide text-zinc-950"
                          style={{ backgroundColor: plan.accent }}
                        >
                          {plan.badge}
                        </span>
                      )}
                    </div>

                    <div className="flex items-baseline gap-1.5 mb-1">
                      <span className="text-4xl font-black text-white">{plan.price}</span>
                      <span className="text-sm text-zinc-400 font-medium">{plan.period}</span>
                    </div>
                    <p className="text-xs font-semibold mb-6" style={{ color: plan.accent }}>
                      {plan.sublabel}
                    </p>

                    <ul className="space-y-3 mb-7 text-sm text-zinc-200">
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2.5">
                          <span
                            className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-xs font-black mt-0.5"
                            style={{
                              backgroundColor: `${plan.accent}1f`,
                              color: plan.accent,
                            }}
                          >
                            ✓
                          </span>
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => openClarityModal(`${plan.name} (${plan.price} ${plan.period})`)}
                    className={`block w-full text-center py-3.5 rounded-2xl text-sm font-extrabold transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] cursor-pointer ${
                      plan.featured
                        ? "bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] hover:brightness-110 text-white shadow-[0_10px_28px_-6px_rgba(244,91,38,0.45)]"
                        : "bg-white/5 hover:bg-white/10 text-white border border-white/15"
                    }`}
                  >
                    Join Discovery Week
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section id="cta" className="py-10 sm:py-12 md:py-14 bg-[#09090c] border-t border-white/5 relative overflow-hidden">
          {/* Glowing backdrop with our brand colors */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-[#03AED2]/10 via-[#F45B26]/5 to-[#D12052]/10 rounded-full blur-[150px] pointer-events-none"></div>

          <div className="max-w-5xl mx-auto px-4 sm:px-6 md:px-8 text-center relative z-10">

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-[-0.03em] text-white mb-4 leading-[1.12]">
              Ready to go from{" "}
              <br className="sm:hidden" />
              <span className="text-zinc-500">confusion</span> to{" "}
              <span className="text-[#F8DE22]">clarity</span>?
            </h2>

            <p className="text-lg sm:text-xl md:text-2xl text-zinc-400 mb-12 max-w-2xl mx-auto leading-relaxed">
              Join hundreds of students transforming their future
            </p>

            <div className="flex flex-col items-center justify-center gap-6">
              <button
                type="button"
                onClick={() => setIsClarityModalOpen(true)}
                className="bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] hover:brightness-110 text-white px-5 sm:px-9 py-3.5 sm:py-4 rounded-full text-[13px] sm:text-base font-extrabold whitespace-nowrap text-center transition-all duration-300 hover:scale-[1.03] active:scale-95 shadow-[0_12px_34px_-8px_rgba(244,91,38,0.55)] cursor-pointer"
              >
                Book Your Free Career Clarity Session
              </button>

              <div className="flex items-center gap-2 text-zinc-400 text-sm sm:text-base font-semibold">
                <a
                  href="https://wa.me/918789198034"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Chat on WhatsApp"
                  className="hover:scale-110 transition-transform"
                >
                  <svg className="w-5 h-5 text-[#25D366] shrink-0" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.965C16.59 1.988 14.113.96 11.498.96c-5.442 0-9.866 4.372-9.87 9.802 0 1.96.512 3.878 1.483 5.581l-.975 3.56 3.655-.957zm11.585-7.719c-.315-.158-1.86-.918-2.149-1.023-.289-.104-.499-.158-.709.158-.21.316-.814 1.024-.997 1.233-.183.21-.367.236-.682.079-.315-.158-1.33-.49-2.534-1.562-.936-.836-1.57-1.868-1.753-2.185-.183-.316-.02-.486.138-.643.142-.142.315-.368.473-.552.158-.184.21-.316.315-.527.105-.21.053-.395-.026-.553-.079-.158-.709-1.71-.972-2.34-.256-.615-.517-.532-.709-.541-.184-.01-.395-.012-.605-.012s-.552.079-.841.395c-.289.316-1.102 1.079-1.102 2.632 0 1.553 1.13 3.053 1.288 3.264.158.21 2.224 3.397 5.388 4.757.753.324 1.34.518 1.799.663.759.241 1.45.207 1.996.126.609-.09 1.86-.761 2.122-1.474.263-.711.263-1.316.184-1.448-.079-.131-.289-.21-.604-.368z" />
                  </svg>
                </a>
                <span>
                  or call:-{" "}
                  <a
                    href="tel:+918789198034"
                    className="text-[#25D366] hover:text-[#03AED2] transition-colors underline underline-offset-4 font-bold"
                  >
                    8789198034
                  </a>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section id="faq" className="py-10 sm:py-12 md:py-14 bg-[#060608] border-t border-white/5">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 md:px-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="divide-y divide-white/10 border-y border-white/10">
              {[
                {
                  q: "Is Discovery Week really free?",
                  a: "Yes. You can book a free Career Clarity Session and experience our mentorship approach before committing to any paid plan.",
                },
                {
                  q: "How do students get their login and password?",
                  a: "Once you register through our form or WhatsApp, the OmegaX Core Admin creates your account using your mobile number and shares your initial password securely. You can change your password anytime inside your dashboard.",
                },
                {
                  q: "What happens after the 7-day Discovery Week?",
                  a: "Our team reviews your goals and matches you with a primary mentor. If you choose to continue, you can pick the 1-Month (₹599), 3-Month (₹1499), or 6-Month (₹2499) pass.",
                },
                {
                  q: "How do we pay for a plan?",
                  a: "We currently accept direct UPI payments with confirmation from the OmegaX team on WhatsApp — simple, safe, and zero extra gateway charges.",
                },
              ].map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full py-4 sm:py-5 flex items-center justify-between gap-4 text-left cursor-pointer group"
                    >
                      <span className="text-sm sm:text-base font-bold text-white group-hover:text-[#F8DE22] transition-colors">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 text-zinc-400 shrink-0 transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-[#F8DE22]" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="pb-5 text-xs sm:text-sm text-zinc-400 leading-relaxed pr-6">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#09090c] border-t border-white/5 pt-12 pb-8 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 relative z-10">

          {/* Header Label inside Footer */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-white/5 pb-8 mb-8 gap-6">
            <div>
              <div className="inline-flex flex-col items-center w-fit leading-none">
                <span className="text-[28px] font-black tracking-tighter text-white leading-[0.95] whitespace-nowrap">
                  Omega<span className="text-[#D12052]">X</span>
                </span>
                <span className="text-[7.5px] font-semibold uppercase tracking-[0.12em] text-zinc-400 mt-[5px] whitespace-nowrap">
                  Look Beyond Limits
                </span>
              </div>
              <p className="text-zinc-500 text-xs sm:text-sm mt-3 max-w-sm">
                Empowering small-town students with elite mentorship and future-ready skills.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-10 mb-10 text-left">
            {/* Column 1: Explore */}
            <div>
              <h5 className="text-sm font-bold text-white uppercase tracking-wider mb-5">Explore</h5>
              <ul className="space-y-3.5">
                {[
                  { label: "About", href: "#about" },
                  { label: "4-Week Program", href: "#journey" },
                  { label: "Pricing", href: "#pricing" },
                  { label: "FAQs", href: "#faq" },
                ].map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className="text-zinc-400 hover:text-white transition-colors duration-200 text-sm font-medium">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 2: For You */}
            <div>
              <h5 className="text-sm font-bold text-white uppercase tracking-wider mb-5">For You</h5>
              <ul className="space-y-3.5">
                {[
                  { label: "Students", href: "/student" },
                  { label: "Mentors", href: "#mentors" },
                  { label: "Sign In", href: "/login" },
                ].map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className="text-zinc-400 hover:text-[#F8DE22] transition-colors duration-200 text-sm font-medium">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Connect */}
            <div>
              <h5 className="text-sm font-bold text-white uppercase tracking-wider mb-5">Connect</h5>
              <ul className="space-y-3.5">
                {[
                  { label: "Book Clarity Call", href: "#cta" },
                  { label: "WhatsApp", href: "https://wa.me/918789198034" },
                  { label: "Call Us", href: "tel:+918789198034" },
                ].map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className="text-zinc-400 hover:text-[#03AED2] transition-colors duration-200 text-sm font-medium">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4: Legal */}
            <div>
              <h5 className="text-sm font-bold text-white uppercase tracking-wider mb-5">Legal</h5>
              <ul className="space-y-3.5">
                {[
                  { label: "Privacy Policy", href: "/privacy" },
                  { label: "Terms of Service", href: "/terms" },
                ].map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className="text-zinc-400 hover:text-[#D12052] transition-colors duration-200 text-sm font-medium">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t border-white/5 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500 font-medium">
            <p>© 2026 OmegaX Ecosystem. All rights reserved.</p>
            <div className="flex gap-6">
              <Link href="/privacy" className="hover:text-zinc-300 transition-colors">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-zinc-300 transition-colors">Terms of Service</Link>
            </div>
          </div>
        </div>
      </footer>
      <ClaritySessionModal
        open={isClarityModalOpen}
        selectedPlan={selectedPlan}
        onClose={() => {
          setIsClarityModalOpen(false);
          setSelectedPlan(null);
        }}
      />
    </div>
  );
}

