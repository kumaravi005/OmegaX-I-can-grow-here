"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { PublicPageShell } from "@/frontend/components/PublicPageShell";
import { ClaritySessionModal } from "@/frontend/components/ClaritySessionModal";
import {
  PROGRAM_ROADMAPS,
  TIMELINE_WEEKS,
} from "@/frontend/lib/site-content";

export default function ProgramPage() {
  const [activeWeek, setActiveWeek] = useState(0);
  const [activeDuration, setActiveDuration] = useState<"1m" | "3m" | "6m" | "1y">("1m");
  const [mobileInlineWeek, setMobileInlineWeek] = useState<number | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  function openModal(plan: string | null = null) {
    setSelectedPlan(plan);
    setModalOpen(true);
  }

  const currentWeek = TIMELINE_WEEKS[activeWeek];
  const visualizerCard = (
    <div
      className="glass-panel p-3.5 sm:p-5 rounded-2xl min-h-[290px] sm:min-h-[340px] flex flex-col justify-between relative overflow-hidden transition-all duration-500"
      style={{
        borderColor: `${currentWeek.color}40`,
        boxShadow: `0 0 40px -15px ${currentWeek.color}30`,
      }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.02)_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

      <div className="relative z-10 flex items-center justify-between border-b border-white/5 pb-2.5">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
          Timeline Visualizer
        </span>
        <span
          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
          style={{
            backgroundColor: `${currentWeek.color}1a`,
            color: currentWeek.color,
          }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full animate-ping"
            style={{ backgroundColor: currentWeek.color }}
          />
          Interactive Demo
        </span>
      </div>

      <div className="relative z-10 my-3 flex-1 min-h-[160px] sm:min-h-[185px] rounded-xl bg-zinc-950/60 border border-white/5 flex items-center justify-center p-2">
        <svg className="w-full h-full max-h-[170px] sm:max-h-[195px] select-none" viewBox="0 0 100 100">
          {currentWeek.connections.map((conn, idx) => {
            const fromNode = currentWeek.nodes[conn.from];
            const toNode = currentWeek.nodes[conn.to];
            if (!fromNode || !toNode) return null;
            return (
              <line
                key={idx}
                x1={fromNode.x}
                y1={fromNode.y}
                x2={toNode.x}
                y2={toNode.y}
                stroke={currentWeek.color}
                strokeOpacity="0.4"
                strokeWidth="1.2"
                strokeDasharray={idx % 2 === 0 ? "3,3" : "none"}
              />
            );
          })}
          {currentWeek.nodes.map((node, idx) => {
            const isStudentActive = node.role === "student-active";
            const isExpert = node.role === "expert";
            const isTarget = node.role === "target";
            let fillColor = "rgb(39, 39, 42)";
            let strokeColor = "rgb(113, 113, 122)";
            let radius = 4;
            if (isStudentActive) {
              fillColor = currentWeek.color;
              strokeColor = "#ffffff";
              radius = 5.5;
            } else if (isExpert) {
              fillColor = "#ffffff";
              strokeColor = currentWeek.color;
              radius = 6.5;
            } else if (isTarget) {
              fillColor = currentWeek.color;
              strokeColor = currentWeek.color;
              radius = 5.5;
            }
            return (
              <g key={idx}>
                {(isStudentActive || isExpert) && (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={radius + 3.5}
                    fill={currentWeek.color}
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
                />
                <text
                  x={node.x}
                  y={node.y + radius + 6}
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

      <div className="relative z-10 border-t border-white/5 pt-2.5">
        <p className="text-sm font-bold mb-1" style={{ color: currentWeek.color }}>
          {currentWeek.title}
        </p>
        <p className="text-zinc-400 text-xs sm:text-[13px] leading-relaxed mb-2.5">
          {currentWeek.details}
        </p>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 bg-white/[0.02] border border-white/5 rounded-xl px-3 py-2">
          <span className="text-xs text-zinc-400 font-semibold">
            {currentWeek.metrics.type}:{" "}
            <strong className="text-zinc-100">{currentWeek.metrics.value}</strong>
          </span>
          <div className="flex items-center gap-2 w-full sm:w-32">
            <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${currentWeek.metrics.progress}%`,
                  backgroundColor: currentWeek.color,
                }}
              />
            </div>
            <span className="text-[10px] text-zinc-500 font-bold shrink-0">
              {currentWeek.metrics.progress}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <PublicPageShell>
      {/* Header */}
      <section className="py-8 sm:py-10 border-b border-white/5 bg-[#09090c]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 md:px-8 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#F8DE22] mb-2">
            OmegaX Program
          </p>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white">
            Structured Mentorship by Duration
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 mt-3 max-w-2xl mx-auto leading-relaxed">
            Explore exactly what happens in our 1-Month, 3-Month, 6-Month, and 1-Year plans — built around school schedules, Board exams, and real habit loops.
          </p>

          {/* 4-Duration Switcher */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-6">
            {(
              [
                { id: "1m", label: "1 Month", sub: "₹599" },
                { id: "3m", label: "3 Months", sub: "₹1,499" },
                { id: "6m", label: "6 Months", sub: "₹2,499" },
                { id: "1y", label: "1 Year", sub: "₹4,499" },
              ] as const
            ).map((tab) => {
              const isSelected = activeDuration === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveDuration(tab.id)}
                  className={`rounded-full px-4 py-2 text-xs sm:text-[13px] font-bold transition-all cursor-pointer border inline-flex items-center gap-1.5 ${
                    isSelected
                      ? "bg-[#F8DE22] text-[#060608] border-[#F8DE22] shadow-[0_6px_18px_-6px_rgba(248,222,34,0.45)]"
                      : "bg-white/[0.03] text-zinc-300 border-white/10 hover:border-white/25 hover:text-white"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`text-[10px] font-semibold ${
                      isSelected ? "text-[#060608]/75" : "text-zinc-500"
                    }`}
                  >
                    {tab.sub}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Active Program Details */}
      <section className="py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          {activeDuration === "1m" ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              <div className="lg:col-span-5">
                <h2 className="text-[1.45rem] sm:text-3xl lg:text-[1.95rem] xl:text-[2.25rem] font-extrabold mb-3 tracking-tight whitespace-nowrap">
                  4-Week Mentorship Cycle
                </h2>
                <p className="text-sm sm:text-base text-zinc-400 mb-6 leading-relaxed">
                  Our foundation rhythm repeats and deepens every month without overwhelming students. Tap any week to explore.
                </p>

                <div className="space-y-3.5">
                  {TIMELINE_WEEKS.map((item, i) => {
                    const isActive = activeWeek === i;
                    return (
                      <div key={item.title} className="space-y-3">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveWeek(i);
                            setMobileInlineWeek(i);
                          }}
                          className="w-full text-left p-4 rounded-2xl border transition-all duration-300 flex gap-4 cursor-pointer focus:outline-none"
                          style={{
                            borderColor: isActive ? item.color : "rgba(255, 255, 255, 0.06)",
                            backgroundColor: isActive ? `${item.color}0a` : "rgba(255, 255, 255, 0.02)",
                          }}
                        >
                          <div
                            className="w-10 h-10 rounded-full flex items-center justify-center font-bold shrink-0 text-sm transition-all duration-300"
                            style={{
                              backgroundColor: isActive ? item.color : "rgba(255, 255, 255, 0.05)",
                              color: isActive ? "#060608" : "#a1a1aa",
                            }}
                          >
                            W{i + 1}
                          </div>
                          <div>
                            <h3
                              className="font-bold text-base transition-colors"
                              style={{ color: isActive ? item.color : "#e4e4e7" }}
                            >
                              {item.title}
                            </h3>
                            <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">{item.desc}</p>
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

              <div className={mobileInlineWeek === null ? "lg:col-span-7" : "hidden lg:block lg:col-span-7"}>
                {visualizerCard}
              </div>
            </div>
          ) : (() => {
            const roadmap = PROGRAM_ROADMAPS[activeDuration];
            return (
              <div className="max-w-5xl mx-auto space-y-6">
                <div className="text-center max-w-2xl mx-auto">
                  <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white">
                    {roadmap.heading}
                  </h2>
                  <p className="text-sm sm:text-base text-zinc-400 mt-2 leading-relaxed">
                    {roadmap.subtitle}
                  </p>
                </div>

                <div
                  className={`grid grid-cols-1 ${
                    roadmap.phases.length === 3 ? "md:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-4"
                  } gap-4`}
                >
                  {roadmap.phases.map((phase) => (
                    <div
                      key={phase.tag}
                      className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 flex flex-col justify-between transition hover:border-white/25"
                      style={{ borderTopColor: phase.color, borderTopWidth: "3px" }}
                    >
                      <div>
                        <p
                          className="text-[11px] font-bold uppercase tracking-[0.12em] mb-1.5"
                          style={{ color: phase.color }}
                        >
                          {phase.tag}
                        </p>
                        <h3 className="text-base font-extrabold text-white leading-snug mb-2">
                          {phase.title}
                        </h3>
                        <p className="text-xs sm:text-[13px] text-zinc-400 leading-relaxed">
                          {phase.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#0d0d14] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs sm:text-[13px]">
                    <span className="font-bold" style={{ color: roadmap.accent }}>
                      {roadmap.effectivePrice}
                    </span>
                    <span className="text-zinc-300">{roadmap.mentors}</span>
                    <span className="text-zinc-400">{roadmap.pauseBuffer}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openModal(roadmap.planLabel)}
                    className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-full bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] hover:brightness-110 px-5 py-2 text-xs sm:text-sm font-extrabold text-white transition cursor-pointer"
                  >
                    Join Discovery Week
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })()}

          {/* Multi-Subject & Exam Sprint Strip */}
          <div className="max-w-5xl mx-auto mt-10 grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-white/10 pt-8">
            <div className="rounded-2xl border border-white/10 bg-[#0d0d14] p-5">
              <h3 className="text-sm font-extrabold text-[#F8DE22] mb-1.5">
                How Multi-Subject Mentors Work
              </h3>
              <p className="text-xs sm:text-[13px] text-zinc-400 leading-relaxed">
                Your Primary Mentor owns the 2 monthly 1-on-1 calls and habit loop. Extra subject mentors handle async doubt chat, tasks, and workshops — each isolated to their own subject.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#0d0d14] p-5">
              <h3 className="text-sm font-extrabold text-[#03AED2] mb-1.5">
                Exam Sprint &amp; Pause Buffer
              </h3>
              <p className="text-xs sm:text-[13px] text-zinc-400 leading-relaxed">
                During Boards or finals, switch into lightweight revision check-ins. Use your built-in 7, 15, or 30-day pause buffer anytime without losing validity days.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#0d0d14] p-5 flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-white mb-1.5">
                  Ready to Compare Prices?
                </h3>
                <p className="text-xs sm:text-[13px] text-zinc-400 leading-relaxed">
                  See side-by-side pricing, split UPI options, and our 7-day satisfaction guarantee.
                </p>
              </div>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#F8DE22] hover:underline mt-3"
              >
                View Pricing Plans
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <ClaritySessionModal
        open={modalOpen}
        selectedPlan={selectedPlan}
        onClose={() => {
          setModalOpen(false);
          setSelectedPlan(null);
        }}
      />
    </PublicPageShell>
  );
}
