"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, ChevronRight, ShieldCheck } from "lucide-react";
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
  "Avinash Kumar": "3 yrs teaching • 2 yrs tech",
  "Dheeraj Kumar": "Data & Analytics mentor",
  "Sabyasachi Panda": "Software & Projects mentor",
};

export default function Home() {
  const [isClarityModalOpen, setIsClarityModalOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  return (
    <PublicPageShell>
      {/* 1. Discovery Week Banner */}
      <section className="w-full">
        <div className="relative w-full overflow-hidden border-b border-white/10 bg-[#0b0b0d]">
          {/* Mobile row */}
          <div className="relative lg:hidden w-full h-40 sm:h-48 overflow-hidden bg-[#0b0b0d]">
            <Image
              src="/discovery-banner-bg.jpg"
              alt="Indian student studying with notebook and laptop"
              fill
              sizes="100vw"
              priority
              className="object-cover object-[96%_22%] pointer-events-none select-none"
            />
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

          {/* Desktop background */}
          <Image
            src="/discovery-banner-bg.jpg"
            alt="Indian student studying with notebook and laptop"
            fill
            sizes="100vw"
            priority
            className="hidden lg:block object-cover object-right pointer-events-none select-none"
          />
          <div className="hidden lg:block pointer-events-none absolute inset-0 bg-gradient-to-r from-[#060608]/80 via-[#060608]/45 to-transparent" />

          <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-4 items-center px-5 pb-6 pt-3 sm:px-8 sm:pb-7 lg:px-10 lg:py-9 lg:min-h-[260px]">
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

            <div className="hidden lg:block lg:col-span-3" aria-hidden="true" />
          </div>
        </div>
      </section>

      {/* 2. Hero + Why OmegaX Comparison */}
      <section className="relative overflow-hidden pt-9 pb-6 sm:pt-11 sm:pb-8">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_55%_60%_at_50%_30%,#000_25%,transparent_100%)]" />
          <div className="absolute top-12 left-1/2 -translate-x-1/2 h-[260px] w-[520px] rounded-full bg-[#F45B26]/10 blur-[120px]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          <div className="max-w-3xl lg:max-w-5xl mx-auto text-center mb-7 sm:mb-9">
            <h1 className="text-[2rem] sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-[-0.035em] leading-[1.08] text-white mb-4 lg:whitespace-nowrap">
              Build a Future{" "}
              <br className="lg:hidden" />
              <span className="text-transparent bg-clip-text bg-[linear-gradient(90deg,#F8DE22_0%,#F45B26_50%,#D12052_100%)]">
                Without Limits
              </span>
            </h1>

            <p className="text-sm sm:text-base md:text-lg text-zinc-400 leading-relaxed max-w-2xl mx-auto text-balance">
              Talent exists everywhere — guidance doesn&apos;t. OmegaX closes the gap for Class 8–12 students with 1-on-1 mentorship and real accountability.
            </p>
          </div>

          <div className="max-w-4xl mx-auto border-t border-white/10">
            <div className="hidden md:grid grid-cols-2 py-3 text-[11px] font-bold uppercase tracking-[0.14em] border-b border-white/10">
              <span className="text-zinc-500">Without Guidance</span>
              <span className="text-[#F8DE22] pl-8 border-l border-white/10">With OmegaX</span>
            </div>

            {[
              {
                before: "Discovering career opportunities too late",
                after: "Early discovery of future careers",
              },
              {
                before: "Low exposure, direction, and confidence",
                after: "1-on-1 personalized mentorship",
              },
              {
                before: "Lack of structured study accountability",
                after: "Weekly tasks & honest mentor reviews",
              },
            ].map((row) => (
              <div
                key={row.before}
                className="grid grid-cols-1 md:grid-cols-2 border-b border-white/10 py-3.5 md:py-4 gap-1.5 md:gap-0 items-center"
              >
                <p className="text-sm sm:text-base text-zinc-500 line-through decoration-zinc-700 md:pr-8">
                  {row.before}
                </p>
                <p className="text-sm sm:text-base md:text-lg font-semibold text-white md:pl-8 md:border-l md:border-white/10 flex items-center gap-2.5">
                  <span className="text-[#F8DE22] text-sm shrink-0">→</span>
                  <span>{row.after}</span>
                </p>
              </div>
            ))}
          </div>

          {/* 3. Who It's For (Instant self-identification while scrolling) */}
          <div className="max-w-4xl mx-auto mt-7 text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-400 mb-3">
              Guidance for every goal (CBSE &amp; BSEB • Classes 8–12)
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {[
                "Board Excellence (10th & 12th)",
                "Engineering",
                "Medical",
                "General Competitions",
                "Defence",
                "Skill Building",
              ].map((track) => (
                <span
                  key={track}
                  className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-semibold text-zinc-200"
                >
                  {track}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. How It Works + 4-Week Snapshot -> /program */}
      <section className="py-7 sm:py-9 bg-[#09090c] border-y border-white/5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#F8DE22]">
                How It Works
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mt-1">
                Your Weekly Mentorship Rhythm
              </h2>
            </div>
            <Link
              href="/program"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#F8DE22] hover:underline shrink-0"
            >
              Explore 1–12 Month Program
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {TIMELINE_WEEKS.map((week, idx) => (
              <Link
                key={week.title}
                href="/program"
                className="rounded-2xl border border-white/10 bg-[#0d0d14] p-4 transition hover:border-white/25"
                style={{ borderTopColor: week.color, borderTopWidth: "3px" }}
              >
                <span
                  className="text-[11px] font-black uppercase tracking-wider"
                  style={{ color: week.color }}
                >
                  Week {idx + 1}
                </span>
                <h3 className="text-sm sm:text-base font-extrabold text-white mt-1 leading-snug">
                  {week.title.replace(/^Week \d+:\s*/, "")}
                </h3>
                <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
                  {week.desc}
                </p>
              </Link>
            ))}
          </div>

          <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-[13px] text-zinc-300 border-t border-white/10 pt-5">
            <p>
              <strong className="text-white">Start Free:</strong> 7-day Discovery Week to understand your study routine and goal track.
            </p>
            <p>
              <strong className="text-white">Matched Mentors:</strong> 1 primary mentor for 1-on-1 calls + subject mentors as your plan grows.
            </p>
            <p>
              <strong className="text-white">100% Virtual:</strong> Calls, chats, cohort groups, and Exam Sprint support straight from home.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Mentors Preview (Trust while scrolling) -> /mentors */}
      <section className="py-8 sm:py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#F8DE22]">
                Our Mentors
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mt-1">
                Guided by Real Experts
              </h2>
            </div>
            <Link
              href="/mentors"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#F8DE22] hover:underline shrink-0"
            >
              Read Full Profiles
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {MENTORS.map((mentor) => (
              <Link
                key={mentor.name}
                href="/mentors"
                className="rounded-2xl border border-white/10 bg-[#0d0d14] overflow-hidden group hover:border-white/25 transition flex flex-col"
              >
                <div
                  className={`relative aspect-[4/4.2] w-full overflow-hidden ${
                    mentor.cutout
                      ? "bg-[radial-gradient(circle_at_50%_30%,rgba(3,174,210,0.22),#0e1118_78%)]"
                      : ""
                  }`}
                >
                  <Image
                    src={mentor.photo}
                    alt={mentor.name}
                    fill
                    sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 20vw"
                    className={`${mentor.imageClass} transition-transform duration-300 pointer-events-none`}
                  />
                </div>
                <div className="p-3 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs sm:text-sm font-extrabold text-white truncate">
                      {mentor.name}
                    </h3>
                    <p
                      className="text-[11px] font-semibold truncate mt-0.5"
                      style={{ color: mentor.color }}
                    >
                      {mentor.role}
                    </p>
                  </div>
                  <p className="text-[10px] text-zinc-400 mt-1.5 leading-snug">
                    {MENTOR_HIGHLIGHTS[mentor.name] ?? mentor.location}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Pricing Snapshot + Trust Strip -> /pricing */}
      <section className="py-8 sm:py-10 bg-[#09090c] border-y border-white/5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#F8DE22]">
                Affordable Plans
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mt-1">
                Simple Plans, Zero Hidden Fees
              </h2>
            </div>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#F8DE22] hover:underline shrink-0"
            >
              Compare Full Details
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {PRICING_PLANS.map((plan) => (
              <Link
                key={plan.id}
                href="/pricing"
                className={`rounded-2xl border p-4 sm:p-5 transition hover:border-white/30 bg-[#0d0d14] flex flex-col justify-between ${
                  plan.badge === "BEST VALUE"
                    ? "border-[#F8DE22]/45"
                    : plan.featured
                    ? "border-[#03AED2]/45"
                    : "border-white/10"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1.5 mb-1">
                    <span className="text-sm font-extrabold text-white">
                      {plan.shortLabel}
                    </span>
                    {plan.badge && (
                      <span
                        className="rounded-full px-1.5 py-0.5 text-[8px] font-black text-zinc-950 shrink-0"
                        style={{ backgroundColor: plan.accent }}
                      >
                        {plan.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-2xl sm:text-3xl font-black text-white">
                    {plan.price}
                  </p>
                  <p className="text-[11px] font-semibold mt-0.5" style={{ color: plan.accent }}>
                    {plan.sublabel}
                  </p>
                </div>
                <div className="mt-3 pt-3 border-t border-white/10 text-[11px] text-zinc-400 space-y-0.5">
                  <p>{plan.summary}</p>
                  {plan.id === "1y" && (
                    <p className="text-zinc-500">or 2 × ₹2,350 split UPI</p>
                  )}
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] sm:text-xs text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#25D366]" />
              7-day refund / mentor switch
            </span>
            <span>•</span>
            <span>14-day upgrade credit</span>
            <span>•</span>
            <span>Exam pause buffer (7–30 days)</span>
            <span>•</span>
            <span>Direct UPI — zero gateway fees</span>
          </div>
        </div>
      </section>

      {/* 7. Quick Top-3 FAQs right on Home -> /pricing#faq */}
      <section className="py-8 sm:py-10">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 md:px-8">
          <div className="flex items-end justify-between gap-3 mb-5">
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
              Quick Questions
            </h2>
            <Link
              href="/pricing#faq"
              className="text-xs font-bold text-[#F8DE22] hover:underline shrink-0"
            >
              All FAQs →
            </Link>
          </div>

          <div className="divide-y divide-white/10 border-y border-white/10">
            {FAQ_ITEMS.slice(0, 3).map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full py-3.5 flex items-center justify-between gap-4 text-left cursor-pointer group"
                  >
                    <span className="text-sm font-bold text-white group-hover:text-[#F8DE22] transition-colors">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 text-zinc-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#F8DE22]" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-4 text-xs sm:text-sm text-zinc-400 leading-relaxed pr-6">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Final CTA */}
      <section className="py-8 sm:py-10 bg-[#09090c] border-t border-white/5 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] bg-gradient-to-tr from-[#03AED2]/10 via-[#F45B26]/5 to-[#D12052]/10 rounded-full blur-[140px] pointer-events-none" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 md:px-8 text-center relative z-10">
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-[-0.03em] text-white mb-3 leading-[1.12]">
            Ready to go from{" "}
            <span className="text-zinc-500">confusion</span> to{" "}
            <span className="text-[#F8DE22]">clarity</span>?
          </h2>
          <p className="text-sm sm:text-lg text-zinc-400 mb-6 max-w-xl mx-auto">
            Join students building steady habits with real mentors across India.
          </p>

          <div className="flex flex-col items-center justify-center gap-4">
            <Link
              href="/contact"
              className="bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] hover:brightness-110 text-white px-6 sm:px-9 py-3.5 rounded-full text-sm sm:text-base font-extrabold whitespace-nowrap transition-all duration-200 hover:scale-[1.03] active:scale-95 shadow-[0_12px_34px_-8px_rgba(244,91,38,0.55)]"
            >
              Book Your Free Career Clarity Session
            </Link>

            <div className="flex items-center gap-2 text-zinc-400 text-sm font-semibold">
              <a
                href={WHATSAPP_URL}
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
                  href={TEL_URL}
                  className="text-[#25D366] hover:text-[#03AED2] transition-colors underline underline-offset-4 font-bold"
                >
                  {CONTACT_PHONE}
                </a>
              </span>
            </div>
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
