"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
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
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm flex flex-col justify-between">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Cycle Architecture
        </span>
        <span className="rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
          Week {activeWeek + 1} of 4
        </span>
      </div>

      <div className="my-4 rounded-xl bg-slate-50 border border-slate-200/80 p-3 flex items-center justify-center min-h-[190px] sm:min-h-[220px]">
        <svg className="w-full h-full max-h-[195px] sm:max-h-[220px] select-none" viewBox="0 0 100 100">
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
                stroke="#0f172a"
                strokeOpacity="0.25"
                strokeWidth="1.2"
                strokeDasharray={idx % 2 === 0 ? "3,3" : "none"}
              />
            );
          })}
          {currentWeek.nodes.map((node, idx) => {
            const isStudentActive = node.role === "student-active";
            const isExpert = node.role === "expert";
            const isTarget = node.role === "target";
            let fillColor = "#e2e8f0";
            let strokeColor = "#64748b";
            let radius = 4;
            if (isStudentActive) {
              fillColor = "#F8DE22";
              strokeColor = "#0f172a";
              radius = 5.5;
            } else if (isExpert) {
              fillColor = "#0f172a";
              strokeColor = "#0f172a";
              radius = 6.2;
            } else if (isTarget) {
              fillColor = "#059669";
              strokeColor = "#065f46";
              radius = 5.5;
            }
            return (
              <g key={idx}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={radius}
                  fill={fillColor}
                  stroke={strokeColor}
                  strokeWidth="1.4"
                />
                <text
                  x={node.x}
                  y={node.y + radius + 5.8}
                  className="fill-slate-700 font-semibold text-[4px]"
                  textAnchor="middle"
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="border-t border-slate-100 pt-3">
        <h3 className="text-sm font-bold text-slate-950 mb-1">
          {currentWeek.title}
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3">
          {currentWeek.details}
        </p>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg bg-slate-50 border border-slate-200 px-3.5 py-2">
          <span className="text-xs text-slate-600 font-medium">
            {currentWeek.metrics.type}:{" "}
            <strong className="text-slate-950">{currentWeek.metrics.value}</strong>
          </span>
          <div className="flex items-center gap-2 w-full sm:w-32">
            <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-slate-950 transition-all duration-500"
                style={{ width: `${currentWeek.metrics.progress}%` }}
              />
            </div>
            <span className="text-[11px] text-slate-500 font-semibold tabular-nums shrink-0">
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
      <section className="py-10 sm:py-14 bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 mb-2">
            OmegaX Program
          </p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-950">
            Structured mentorship by duration
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-3 max-w-2xl mx-auto leading-relaxed">
            See exactly what happens in our 1-Month, 3-Month, 6-Month, and 1-Year plans — built around school schedules, Board exams, and real habit loops.
          </p>

          {/* Segmented Duration Switcher */}
          <div className="inline-flex flex-wrap items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white p-1 mt-7 shadow-xs">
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
                  className={`rounded-lg px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer inline-flex items-center gap-1.5 ${
                    isSelected
                      ? "bg-slate-950 text-white"
                      : "text-slate-600 hover:text-slate-950 hover:bg-slate-50"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`text-[11px] font-medium tabular-nums ${
                      isSelected ? "text-[#F8DE22]" : "text-slate-400"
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
      <section className="py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {activeDuration === "1m" ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-5">
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 mb-2">
                  4-Week Mentorship Cycle
                </h2>
                <p className="text-sm sm:text-base text-slate-600 mb-6 leading-relaxed">
                  Our core monthly rhythm keeps students consistent without burning them out alongside school. Tap any week to inspect.
                </p>

                <div className="space-y-2.5">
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
                          className={`w-full text-left p-4 rounded-xl border transition flex gap-3.5 cursor-pointer ${
                            isActive
                              ? "border-slate-950 bg-slate-50 shadow-xs"
                              : "border-slate-200 bg-white hover:border-slate-300"
                          }`}
                        >
                          <div
                            className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold shrink-0 text-xs tabular-nums ${
                              isActive
                                ? "bg-slate-950 text-[#F8DE22]"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            W{i + 1}
                          </div>
                          <div>
                            <h3 className="font-semibold text-sm sm:text-[15px] text-slate-950">
                              {item.title}
                            </h3>
                            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                              {item.desc}
                            </p>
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
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
                    {roadmap.heading}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
                    {roadmap.subtitle}
                  </p>
                </div>

                <div
                  className={`grid grid-cols-1 ${
                    roadmap.phases.length === 3 ? "md:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-4"
                  } gap-4`}
                >
                  {roadmap.phases.map((phase, idx) => (
                    <div
                      key={phase.tag}
                      className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between"
                    >
                      <div>
                        <span className="inline-flex rounded-md bg-slate-100 border border-slate-200 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-700 mb-3">
                          {phase.tag}
                        </span>
                        <h3 className="text-base font-bold text-slate-950 leading-snug mb-2">
                          {phase.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {phase.desc}
                        </p>
                      </div>
                      <p className="text-[11px] font-medium text-slate-400 mt-4 pt-3 border-t border-slate-100">
                        Phase {idx + 1} of {roadmap.phases.length}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm">
                    <span className="font-bold text-emerald-700">{roadmap.effectivePrice}</span>
                    <span className="inline-flex items-center gap-1.5 text-slate-700 font-medium">
                      <Check className="h-4 w-4 text-emerald-600" />
                      {roadmap.mentors}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-slate-600">
                      <Check className="h-4 w-4 text-emerald-600" />
                      {roadmap.pauseBuffer}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openModal(roadmap.planLabel)}
                    className="shrink-0 inline-flex items-center justify-center gap-2 rounded-lg bg-slate-950 hover:bg-slate-800 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white transition cursor-pointer"
                  >
                    Join Discovery Week
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })()}

          {/* Support Policies */}
          <div className="max-w-5xl mx-auto mt-12 grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-200 pt-10">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
              <h3 className="text-sm font-bold text-slate-950 mb-1.5">
                Multi-Subject Mentor Model
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Your Primary Mentor owns the 2 monthly 1-on-1 calls and habit loop. Subject mentors handle async doubt chat, tasks, and workshops — isolated per subject.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
              <h3 className="text-sm font-bold text-slate-950 mb-1.5">
                Exam Sprint &amp; Pause Buffer
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                During Boards or school exams, switch into lightweight revision check-ins. Use your built-in 7, 15, or 30-day pause buffer without losing validity days.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-950 mb-1.5">
                  Compare Plans &amp; Split UPI
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Review side-by-side pricing, split UPI options for the 1-Year plan, and our 7-day satisfaction guarantee.
                </p>
              </div>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-950 hover:underline mt-3"
              >
                View Pricing Plans
                <ArrowRight className="h-3.5 w-3.5" />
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
