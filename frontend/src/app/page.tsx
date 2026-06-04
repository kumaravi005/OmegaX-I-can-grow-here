"use client";

import { useState } from "react";
import Link from "next/link";

const heroNodes = [
  // Inner ring
  { id: 0, x: 50, y: 25, color: "#03AED2", size: 2.2, glow: true },
  { id: 1, x: 68, y: 35, color: "#9333ea", size: 1.8, glow: false },
  { id: 2, x: 68, y: 65, color: "#03AED2", size: 2.2, glow: true },
  { id: 3, x: 50, y: 75, color: "#D12052", size: 2.8, glow: true },
  { id: 4, x: 32, y: 65, color: "#9333ea", size: 1.8, glow: false },
  { id: 5, x: 32, y: 35, color: "#03AED2", size: 2.2, glow: true },

  // Mid ring
  { id: 6, x: 50, y: 10, color: "#03AED2", size: 3.2, glow: true },
  { id: 7, x: 78, y: 22, color: "#2563eb", size: 1.8, glow: false },
  { id: 8, x: 88, y: 50, color: "#D12052", size: 3.2, glow: true },
  { id: 9, x: 78, y: 78, color: "#03AED2", size: 2.2, glow: true },
  { id: 10, x: 50, y: 90, color: "#2563eb", size: 3.2, glow: true },
  { id: 11, x: 22, y: 78, color: "#9333ea", size: 1.8, glow: false },
  { id: 12, x: 12, y: 50, color: "#03AED2", size: 3.2, glow: true },
  { id: 13, x: 22, y: 22, color: "#D12052", size: 2.2, glow: true },

  // Outer ring / floating details
  { id: 14, x: 65, y: 15, color: "#9333ea", size: 1.8, glow: false },
  { id: 15, x: 85, y: 35, color: "#03AED2", size: 2.2, glow: true },
  { id: 16, x: 82, y: 65, color: "#2563eb", size: 1.8, glow: false },
  { id: 17, x: 62, y: 85, color: "#D12052", size: 2.8, glow: true },
  { id: 18, x: 38, y: 85, color: "#03AED2", size: 2.2, glow: true },
  { id: 19, x: 18, y: 65, color: "#9333ea", size: 1.8, glow: false },
  { id: 20, x: 15, y: 35, color: "#2563eb", size: 1.8, glow: false },
  { id: 21, x: 35, y: 15, color: "#03AED2", size: 2.8, glow: true },
];

const heroConnections = [
  // Inner ring connections
  { from: 0, to: 1 }, { from: 1, to: 2 }, { from: 2, to: 3 },
  { from: 3, to: 4 }, { from: 4, to: 5 }, { from: 5, to: 0 },

  // Cross connections (sphere mesh)
  { from: 0, to: 6 }, { from: 1, to: 7 }, { from: 2, to: 8 },
  { from: 3, to: 9 }, { from: 4, to: 11 }, { from: 5, to: 13 },

  // Mid ring connections
  { from: 6, to: 14 }, { from: 14, to: 7 }, { from: 7, to: 15 },
  { from: 15, to: 8 }, { from: 8, to: 16 }, { from: 16, to: 9 },
  { from: 9, to: 17 }, { from: 17, to: 10 }, { from: 10, to: 18 },
  { from: 18, to: 11 }, { from: 11, to: 19 }, { from: 19, to: 12 },
  { from: 12, to: 20 }, { from: 20, to: 13 }, { from: 13, to: 21 },
  { from: 21, to: 6 },

  // Secondary cross diagonals
  { from: 0, to: 14 }, { from: 1, to: 15 }, { from: 2, to: 17 },
  { from: 3, to: 18 }, { from: 4, to: 20 }, { from: 5, to: 21 },
  { from: 6, to: 7 }, { from: 7, to: 8 }, { from: 8, to: 9 },
  { from: 9, to: 10 }, { from: 10, to: 11 }, { from: 11, to: 12 },
  { from: 12, to: 13 }, { from: 13, to: 6 }
];

export default function Home() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeWeek, setActiveWeek] = useState(0);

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

  return (
    <div className="flex flex-col min-h-screen bg-[#060608] text-zinc-100 selection:bg-[#03AED2]/30 overflow-x-hidden w-full max-w-full relative">
      {/* Background glowing gradients styled with our custom color palette */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-[#03AED2]/5 rounded-full blur-[150px] pointer-events-none -z-20"></div>
      <div className="absolute top-[120vh] right-1/4 w-[600px] h-[600px] bg-[#F45B26]/5 rounded-full blur-[180px] pointer-events-none -z-20"></div>
      <div className="absolute bottom-0 left-1/3 w-[700px] h-[700px] bg-[#D12052]/5 rounded-full blur-[200px] pointer-events-none -z-20"></div>

      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-[#F8DE22] border-b border-[#F45B26]/15 shadow-[0_4px_35px_-5px_rgba(248,222,34,0.3)] transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 h-20 flex items-center justify-between">
          <div className="text-2xl font-black tracking-tighter text-[#060608]">
            Omega<span className="text-[#D12052]">X</span>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex gap-8 text-sm font-bold text-zinc-800">
            <Link href="#problem" className="hover:text-black transition-colors duration-200">The Problem</Link>
            <Link href="#ecosystem" className="hover:text-white transition-colors duration-200 md:hover:text-black">Mentorship Ecosystem</Link>
            <Link href="#journey" className="hover:text-white transition-colors duration-200 md:hover:text-black">Growth Journey</Link>
            <Link href="#pricing" className="hover:text-white transition-colors duration-200 md:hover:text-black">Pricing</Link>
          </div>

          <div className="hidden sm:flex items-center gap-4">
            <button className="bg-gradient-to-r from-[#03AED2] to-[#F45B26] hover:opacity-95 text-white px-6 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer shadow-[0_4px_15px_rgba(3,174,210,0.2)]">
              Join Discovery Week
            </button>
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

        {/* Mobile Navigation Dropdown Menu */}
        <div className={`md:hidden absolute top-20 left-0 w-full bg-[#F8DE22] border-b border-[#F45B26]/15 shadow-2xl transition-all duration-300 ease-in-out origin-top z-50 ${isMobileMenuOpen
            ? "opacity-100 translate-y-0 pointer-events-auto block py-8"
            : "opacity-0 -translate-y-4 pointer-events-none hidden py-0"
          }`}>
          <div className="flex flex-col items-center gap-6 px-6">
            <Link
              href="#problem"
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-lg font-bold text-zinc-800 hover:text-black transition-colors duration-200"
            >
              The Problem
            </Link>
            <Link
              href="#ecosystem"
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-lg font-bold text-zinc-800 hover:text-black transition-colors duration-200"
            >
              Mentorship Ecosystem
            </Link>
            <Link
              href="#journey"
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-lg font-bold text-zinc-800 hover:text-black transition-colors duration-200"
            >
              Growth Journey
            </Link>
            <Link
              href="#pricing"
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-lg font-bold text-zinc-800 hover:text-black transition-colors duration-200"
            >
              Pricing
            </Link>
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-full max-w-xs bg-gradient-to-r from-[#03AED2] to-[#F45B26] hover:opacity-95 text-white py-3.5 rounded-xl text-base font-bold transition-all duration-200 hover:scale-[1.02] active:scale-98 cursor-pointer shadow-[0_4px_20px_rgba(3,174,210,0.2)]"
            >
              Join Discovery Week
            </button>
          </div>
        </div>
      </nav>

      <main className="flex-1 pt-20">
        {/* Hero Section */}
        <section className="relative min-h-[60vh] sm:min-h-[75vh] md:min-h-[80vh] flex items-center justify-center overflow-hidden pt-12 pb-16 sm:py-24 md:py-32">


          {/* Spherical High-Tech Constellation Background SVG */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none -z-10 overflow-hidden">
            {/* Glowing background mesh gradient blobs */}
            <div className="absolute w-[300px] sm:w-[450px] md:w-[700px] h-[300px] sm:h-[450px] md:h-[700px] bg-gradient-to-tr from-[#03AED2]/5 via-purple-950/5 to-[#D12052]/5 rounded-full blur-[80px] sm:blur-[120px] -z-20"></div>

            {/* Constellation Sphere Vector */}
            <svg
              className="w-[75vw] h-[75vw] sm:w-[85vw] sm:h-[85vw] max-w-[550px] max-h-[550px] opacity-40 animate-[rotate_100s_linear_infinite]"
              viewBox="0 0 100 100"
            >
              {/* Spherical lattice connection lines */}
              {heroConnections.map((conn, idx) => {
                const fromNode = heroNodes[conn.from];
                const toNode = heroNodes[conn.to];
                if (!fromNode || !toNode) return null;
                return (
                  <line
                    key={idx}
                    x1={fromNode.x}
                    y1={fromNode.y}
                    x2={toNode.x}
                    y2={toNode.y}
                    stroke="rgba(255, 255, 255, 0.15)"
                    strokeWidth="0.3"
                    strokeDasharray={idx % 4 === 0 ? "1,1" : "none"}
                  />
                );
              })}

              {/* Glowing spherical nodes */}
              {heroNodes.map((node) => (
                <g key={node.id}>
                  {node.glow && (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={node.size + 1.5}
                      fill={node.color}
                      fillOpacity="0.15"
                      className="animate-pulse"
                    />
                  )}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={node.size}
                    fill={node.color}
                    fillOpacity="0.8"
                  />
                </g>
              ))}
            </svg>
          </div>

          <div className="max-w-5xl mx-auto px-4 sm:px-6 md:px-8 text-center z-10">

            <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tighter mb-6 sm:mb-8 leading-[1.1] sm:leading-tight">
              Build a <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#03AED2] via-[#F8DE22] via-[#F45B26] to-[#D12052] bg-[length:200%_auto] animate-[gradient_6s_linear_infinite]">Bigger Future</span>
            </h1>

            <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-zinc-400 mb-8 sm:mb-12 max-w-3xl mx-auto leading-relaxed">
              A structured mentorship and future-readiness ecosystem for students from small towns. Stop waiting for opportunities. Start building them.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center w-full max-w-md mx-auto sm:max-w-none">
              <button className="bg-gradient-to-r from-[#03AED2] to-[#D12052] hover:opacity-95 text-white px-8 py-4.5 rounded-full text-base sm:text-lg font-bold transition-all transform hover:scale-[1.03] active:scale-95 w-full sm:w-auto shadow-[0_0_40px_-10px_rgba(3,174,210,0.5)] cursor-pointer">
                Start Free Discovery Week
              </button>
              <button className="bg-gradient-to-b from-[#0b1b3d] to-[#030814] text-white border border-[#3b82f6]/40 hover:border-[#3b82f6] px-8 py-4.5 rounded-full text-base sm:text-lg font-bold transition-all duration-300 w-full sm:w-auto cursor-pointer shadow-[inset_0_1px_1px_rgba(255,255,255,0.1),_0_0_25px_rgba(59,130,246,0.15)] hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),_0_0_35px_rgba(59,130,246,0.35)] hover:scale-[1.03] active:scale-95">
                Explore the Ecosystem
              </button>
            </div>
          </div>
        </section>

        {/* Problem Section */}
        <section id="problem" className="py-20 sm:py-28 md:py-36 relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
            <div className="text-center mb-16 sm:mb-24">
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold mb-6 tracking-tight">
                Talent exists everywhere.<br />
                <span className="text-zinc-500">Guidance doesn&apos;t.</span>
              </h2>
              <p className="text-base sm:text-lg md:text-xl text-zinc-400 max-w-3xl mx-auto leading-relaxed">
                The gap between urban and small-town students isn&apos;t intelligence. It&apos;s exposure, mentorship, and structured guidance.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-16 md:gap-12 pt-10">
              {/* The Problem Card */}
              <div className="relative pt-12 pb-10 px-6 sm:px-8 md:px-10 rounded-3xl bg-[#C25A1E] border border-black/20 hover:shadow-2xl hover:scale-[1.01] transition-all duration-300">
                {/* Layered Top Pill for "The Problem" */}
                <div className="absolute top-0 left-6 sm:left-8 -translate-y-1/2 bg-gradient-to-b from-[#ff1a1a] to-[#990000] rounded-xl py-3 px-8 shadow-[0_4px_15px_rgba(255,26,26,0.3)] border border-red-500/25">
                  <span className="text-lg sm:text-xl font-extrabold tracking-wide text-[#F8DE22]">
                    The Problem
                  </span>
                </div>

                <ul className="space-y-5 text-white font-bold mt-4">
                  <li className="flex items-start gap-3.5 text-base sm:text-lg">
                    <span className="text-[#F8DE22] mt-1 shrink-0 bg-black/15 p-1 rounded-full">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                    </span>
                    Discovering career opportunities too late
                  </li>
                  <li className="flex items-start gap-3.5 text-base sm:text-lg">
                    <span className="text-[#F8DE22] mt-1 shrink-0 bg-black/15 p-1 rounded-full">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                    </span>
                    Low technology exposure and confidence
                  </li>
                  <li className="flex items-start gap-3.5 text-base sm:text-lg">
                    <span className="text-[#F8DE22] mt-1 shrink-0 bg-black/15 p-1 rounded-full">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                    </span>
                    Lack of structured accountability
                  </li>
                </ul>
              </div>

              {/* The Solution Card */}
              <div className="relative pt-12 pb-10 px-6 sm:px-8 md:px-10 rounded-3xl bg-[#4A7235] border border-black/20 hover:shadow-2xl hover:scale-[1.01] transition-all duration-300">
                {/* Layered Top Pill for "The OmegaX Solution" */}
                <div className="absolute top-0 left-6 sm:left-8 -translate-y-1/2 bg-gradient-to-b from-[#00cc44] to-[#006622] rounded-xl py-3 px-8 shadow-[0_4px_15px_rgba(0,204,68,0.3)] border border-emerald-500/25">
                  <span className="text-lg sm:text-xl font-extrabold tracking-wide text-[#F8DE22]">
                    The OmegaX Solution
                  </span>
                </div>

                <ul className="space-y-5 text-white font-bold mt-4">
                  <li className="flex items-start gap-3.5 text-base sm:text-lg">
                    <span className="text-[#F8DE22] mt-1 shrink-0 bg-black/15 p-1 rounded-full">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                    </span>
                    Early discovery of future careers
                  </li>
                  <li className="flex items-start gap-3.5 text-base sm:text-lg">
                    <span className="text-[#F8DE22] mt-1 shrink-0 bg-black/15 p-1 rounded-full">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                    </span>
                    1-on-1 personalized mentorship
                  </li>
                  <li className="flex items-start gap-3.5 text-base sm:text-lg">
                    <span className="text-[#F8DE22] mt-1 shrink-0 bg-black/15 p-1 rounded-full">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                    </span>
                    Task-based accountability systems
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="ecosystem" className="py-20 sm:py-28 md:py-36 bg-[#09090c] border-y border-white/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold mb-16 text-center tracking-tight">How the Ecosystem Works</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { step: "01", title: "Discovery Week", desc: "A 7-day observation period analyzing communication, curiosity, and discipline.", color: "#03AED2" },
                { step: "02", title: "Mentor Matching", desc: "You are paired with a primary mentor based on your profile and aspirations.", color: "#F8DE22" },
                { step: "03", title: "The Habit Loop", desc: "Tasks assigned -> You execute -> Submissions -> Mentor reviews and guides.", color: "#F45B26" }
              ].map((item, i) => (
                <div
                  key={i}
                  className="glass-panel p-6 sm:p-8 rounded-2xl group transition-all duration-300"
                  style={{
                    // Dynamic border styling on hover using the palette colors
                    borderImage: `linear-gradient(to bottom, ${item.color}, transparent) 1`
                  }}
                >
                  <div
                    className="text-5xl font-black mb-6 transition-all duration-300 group-hover:scale-105 origin-left"
                    style={{ color: item.color }}
                  >
                    {item.step}
                  </div>
                  <h3 className="text-xl font-bold mb-4">{item.title}</h3>
                  <p className="text-zinc-400 leading-relaxed text-sm sm:text-base">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Mentorship Structure (Interactive Timeline with dynamic week colors) */}
        <section id="journey" className="py-20 sm:py-28 md:py-36 relative overflow-hidden">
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
                      <button
                        key={i}
                        onClick={() => setActiveWeek(i)}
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
                    );
                  })}
                </div>
              </div>

              {/* Right Side: Interactive Visualizer (Changes colors dynamically) */}
              <div className="lg:col-span-7">
                <div
                  className="glass-panel p-6 sm:p-8 rounded-3xl min-h-[450px] sm:min-h-[500px] flex flex-col justify-between relative overflow-hidden transition-all duration-500"
                  style={{
                    borderColor: `${timelineWeeks[activeWeek].color}40`,
                    boxShadow: `0 0 40px -15px ${timelineWeeks[activeWeek].color}30`
                  }}
                >
                  {/* Decorative background grid */}
                  <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.02)_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none"></div>

                  {/* Dynamic Graphic Top Header */}
                  <div className="relative z-10 flex items-center justify-between border-b border-white/5 pb-4">
                    <span className="text-xs font-semibold uppercase tracking-widest text-zinc-500">Timeline Interactive Visualizer</span>
                    <span
                      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold"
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
                  <div className="relative z-10 my-6 flex-1 min-h-[220px] rounded-2xl bg-zinc-950/60 border border-white/5 flex items-center justify-center p-4">

                    {/* SVG Interactive Node Visualizer */}
                    <svg className="w-full h-full max-h-[240px] select-none" viewBox="0 0 100 100">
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
                  <div className="relative z-10 border-t border-white/5 pt-4">
                    <p
                      className="text-sm font-bold mb-1"
                      style={{ color: timelineWeeks[activeWeek].color }}
                    >
                      {timelineWeeks[activeWeek].title}
                    </p>
                    <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed mb-4">{timelineWeeks[activeWeek].details}</p>

                    {/* Progress Bar / Metric Badge */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 bg-white/[0.02] border border-white/5 rounded-xl px-4 py-2.5">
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
              </div>

            </div>
          </div>
        </section>

        {/* Meet Our Mentors Section */}
        <section id="mentors" className="py-20 sm:py-28 md:py-36 bg-[#09090c] border-y border-white/5 relative overflow-hidden">
          {/* Glowing blobs in background styled with our custom color palette */}
          <div className="absolute top-1/4 left-10 w-96 h-96 bg-[#03AED2]/5 rounded-full blur-[100px] -z-10 pointer-events-none"></div>
          <div className="absolute bottom-1/4 right-10 w-96 h-96 bg-[#D12052]/5 rounded-full blur-[100px] -z-10 pointer-events-none"></div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
            <div className="text-center mb-16 sm:mb-24">
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold mb-6 tracking-tight">Meet Our Mentors</h2>
              <p className="text-base sm:text-lg md:text-xl text-zinc-400 max-w-3xl mx-auto leading-relaxed">
                Empowering you with guidance from professionals who traversed the same path from small towns to premier tech and creative capitals.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 max-w-6xl mx-auto">
              {[
                {
                  name: "Aarav Sharma",
                  role: "Software Engineer",
                  location: "From Patna, now at Bangalore",
                  photo: "/mentor1.png",
                  color: "#03AED2"
                },
                {
                  name: "Neha Verma",
                  role: "Product Designer",
                  location: "From Ranchi, now at Delhi",
                  photo: "/mentor2.png",
                  color: "#F8DE22"
                },
                {
                  name: "Kabir Mehta",
                  role: "Content Creator",
                  location: "From Muzaffarpur, now at Mumbai",
                  photo: "/mentor3.png",
                  color: "#F45B26"
                }
              ].map((mentor, i) => (
                <div
                  key={i}
                  className="glass-panel p-8 rounded-3xl text-center group hover:bg-white/[0.03] transition-all duration-300 relative overflow-hidden"
                  style={{
                    borderColor: `${mentor.color}25`,
                    boxShadow: `0 0 30px -15px ${mentor.color}20`
                  }}
                >
                  {/* Subtle colored mesh background inside card */}
                  <div
                    className="absolute -top-10 -right-10 w-24 h-24 rounded-full blur-[40px] opacity-20 pointer-events-none"
                    style={{ backgroundColor: mentor.color }}
                  ></div>

                  {/* Mentor avatar circular container */}
                  <div className="relative w-32 h-32 mx-auto mb-6">
                    <div
                      className="absolute inset-0 rounded-full blur-md opacity-30 group-hover:opacity-60 transition-all duration-500 scale-105"
                      style={{ backgroundColor: mentor.color }}
                    ></div>
                    <div className="relative w-full h-full rounded-full border-2 border-white/10 overflow-hidden shadow-xl shadow-black/35 group-hover:scale-[1.03] group-hover:border-white/20 transition-all duration-300">
                      <img
                        src={mentor.photo}
                        alt={mentor.name}
                        className="w-full h-full object-cover pointer-events-none"
                      />
                    </div>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-extrabold text-white mb-2">{mentor.name}</h3>

                  {/* Styled Role Badge */}
                  <div className="inline-flex px-3 py-1 rounded-full text-xs font-black tracking-wider uppercase mb-4"
                    style={{
                      backgroundColor: `${mentor.color}15`,
                      color: mentor.color,
                      border: `1px solid ${mentor.color}35`
                    }}
                  >
                    {mentor.role}
                  </div>

                  {/* Styled Location Path */}
                  <div className="flex items-center justify-center gap-2 text-zinc-400 text-sm sm:text-base mt-2">
                    <svg className="w-4 h-4 text-zinc-500 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                    </svg>
                    <span>
                      {mentor.location.split(',')[0]} <span className="text-zinc-500">→</span> <strong className="text-zinc-200">{mentor.location.split(',')[1].replace('now at ', '').trim()}</strong>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing (Styled with custom gradients) */}
        <section id="pricing" className="py-20 sm:py-28 md:py-36">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 md:px-8 text-center">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold mb-6 tracking-tight">Invest in Your Future</h2>
            <p className="text-base sm:text-lg md:text-xl text-zinc-400 mb-12">Simple, transparent pricing designed to be accessible.</p>

            <div className="glass-panel p-6 sm:p-10 md:p-12 rounded-3xl border-[#03AED2]/30 relative overflow-hidden group hover:border-[#03AED2]/50 transition-all duration-300">
              {/* Highlight effect styled with the palette gradient */}
              <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-[#03AED2] via-[#F8DE22] via-[#F45B26] to-[#D12052]"></div>

              <div className="absolute top-4 right-1/2 translate-x-1/2 sm:translate-x-0 sm:right-6 bg-[#03AED2] text-zinc-950 px-4 py-1 rounded-full text-xs font-bold tracking-wide shadow-[0_0_15px_rgba(3,174,210,0.3)]">
                MOST POPULAR
              </div>

              <h3 className="text-2xl sm:text-3xl font-bold mb-2 mt-4 sm:mt-0">3-Month Growth Pass</h3>
              <div className="text-4xl sm:text-5xl font-extrabold my-8 text-white">
                ₹1499 <span className="text-lg sm:text-xl text-zinc-500 font-normal">/ 3 months</span>
              </div>

              <ul className="space-y-4 text-left max-w-sm mx-auto mb-10 text-sm sm:text-base">
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-[#03AED2]/10 flex items-center justify-center text-[#03AED2] shrink-0 font-bold">✓</span>
                  Dedicated Primary Mentor
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-[#03AED2]/10 flex items-center justify-center text-[#03AED2] shrink-0 font-bold">✓</span>
                  Full Task & Tracking System
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-[#03AED2]/10 flex items-center justify-center text-[#03AED2] shrink-0 font-bold">✓</span>
                  Weekly Live Sessions
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-[#03AED2]/10 flex items-center justify-center text-[#03AED2] shrink-0 font-bold">✓</span>
                  Exclusive Community Access
                </li>
              </ul>

              <button className="w-full bg-gradient-to-r from-[#03AED2] to-[#F45B26] hover:opacity-95 text-white py-4.5 rounded-2xl text-base sm:text-lg font-extrabold transition-all duration-300 hover:scale-[1.02] active:scale-98 cursor-pointer shadow-[0_10px_25px_-5px_rgba(244,91,38,0.3)]">
                Join Discovery Week
              </button>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section id="cta" className="py-24 sm:py-32 bg-[#060608] border-t border-white/5 relative overflow-hidden">
          {/* Glowing backdrop with our brand colors */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-[#03AED2]/10 via-[#F45B26]/5 to-[#D12052]/10 rounded-full blur-[150px] pointer-events-none"></div>

          <div className="max-w-5xl mx-auto px-4 sm:px-6 md:px-8 text-center relative z-10">

            <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tighter text-white mb-6 leading-none">
              Ready to go from <br className="sm:hidden" />
              <span className="text-[#F8DE22]">confusion</span> to <span className="text-[#03AED2]">clarity</span>?
            </h2>

            <p className="text-lg sm:text-xl md:text-2xl text-zinc-400 mb-12 max-w-2xl mx-auto leading-relaxed">
              Join hundreds of students transforming their future
            </p>

            <div className="flex flex-col items-center justify-center gap-6">
              <button className="bg-gradient-to-b from-[#0b1b3d] to-[#030814] text-white border border-[#3b82f6]/40 hover:border-[#3b82f6] px-8 sm:px-12 py-5 rounded-full text-base sm:text-lg font-black transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer shadow-[inset_0_1px_1px_rgba(255,255,255,0.1),_0_0_35px_rgba(59,130,246,0.15)] hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),_0_0_45px_rgba(59,130,246,0.35)]">
                Book Your Free Career Clarity Session
              </button>

              <div className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors duration-200 text-sm sm:text-base font-semibold">
                <svg className="w-5 h-5 text-[#25D366] shrink-0" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.965C16.59 1.988 14.113.96 11.498.96c-5.442 0-9.866 4.372-9.87 9.802 0 1.96.512 3.878 1.483 5.581l-.975 3.56 3.655-.957zm11.585-7.719c-.315-.158-1.86-.918-2.149-1.023-.289-.104-.499-.158-.709.158-.21.316-.814 1.024-.997 1.233-.183.21-.367.236-.682.079-.315-.158-1.33-.49-2.534-1.562-.936-.836-1.57-1.868-1.753-2.185-.183-.316-.02-.486.138-.643.142-.142.315-.368.473-.552.158-.184.21-.316.315-.527.105-.21.053-.395-.026-.553-.079-.158-.709-1.71-.972-2.34-.256-.615-.517-.532-.709-.541-.184-.01-.395-.012-.605-.012s-.552.079-.841.395c-.289.316-1.102 1.079-1.102 2.632 0 1.553 1.13 3.053 1.288 3.264.158.21 2.224 3.397 5.388 4.757.753.324 1.34.518 1.799.663.759.241 1.45.207 1.996.126.609-.09 1.86-.761 2.122-1.474.263-.711.263-1.316.184-1.448-.079-.131-.289-.21-.604-.368z" />
                </svg>
                <span>
                  Or WhatsApp us:{" "}
                  <a
                    href="https://wa.me/910000000000"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#25D366] hover:text-[#03AED2] transition-colors underline underline-offset-4 font-bold"
                  >
                    +91 XXXXX XXXXX
                  </a>
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#09090c] border-t border-white/5 pt-20 pb-12 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 relative z-10">

          {/* Header Label inside Footer */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-white/5 pb-12 mb-12 gap-6">
            <div>
              <div className="text-2xl font-black tracking-tighter text-white">
                Omega<span className="text-[#D12052]">X</span>
              </div>
              <p className="text-zinc-500 text-xs sm:text-sm mt-1 max-w-sm">
                Empowering small-town students with elite mentorship and future-ready skills.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-10 md:gap-12 mb-16 text-left">
            {/* Column 1: About */}
            <div>
              <h5 className="text-sm font-bold text-white uppercase tracking-wider mb-5">About</h5>
              <ul className="space-y-3.5">
                {["Our Story", "Mission", "Team"].map((item, idx) => (
                  <li key={idx}>
                    <Link href={`#about-${item.toLowerCase().replace(" ", "-")}`} className="text-zinc-400 hover:text-white transition-colors duration-200 text-sm font-medium">
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 2: For You */}
            <div>
              <h5 className="text-sm font-bold text-white uppercase tracking-wider mb-5">For You</h5>
              <ul className="space-y-3.5">
                {["Students", "Parents", "Mentors"].map((item, idx) => (
                  <li key={idx}>
                    <Link href={`#for-${item.toLowerCase().replace(" ", "-")}`} className="text-zinc-400 hover:text-[#F8DE22] transition-colors duration-200 text-sm font-medium">
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Resources */}
            <div>
              <h5 className="text-sm font-bold text-white uppercase tracking-wider mb-5">Resources</h5>
              <ul className="space-y-3.5">
                {["Blog", "FAQs", "Contact"].map((item, idx) => (
                  <li key={idx}>
                    <Link href={`#resources-${item.toLowerCase().replace(" ", "-")}`} className="text-zinc-400 hover:text-[#03AED2] transition-colors duration-200 text-sm font-medium">
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4: Legal */}
            <div>
              <h5 className="text-sm font-bold text-white uppercase tracking-wider mb-5">Legal</h5>
              <ul className="space-y-3.5">
                {["Privacy", "Terms", "Refund Policy"].map((item, idx) => (
                  <li key={idx}>
                    <Link href={`#legal-${item.toLowerCase().replace(" ", "-")}`} className="text-zinc-400 hover:text-[#D12052] transition-colors duration-200 text-sm font-medium">
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t border-white/5 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500 font-medium">
            <p>© 2026 OmegaX Ecosystem. All rights reserved.</p>
            <div className="flex gap-6">
              <Link href="#privacy-policy" className="hover:text-zinc-300 transition-colors">Privacy Policy</Link>
              <Link href="#terms-of-service" className="hover:text-zinc-300 transition-colors">Terms of Service</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

