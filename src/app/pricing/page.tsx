"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { PublicPageShell } from "@/frontend/components/PublicPageShell";
import { ClaritySessionModal } from "@/frontend/components/ClaritySessionModal";
import {
  FAQ_ITEMS,
  PLAN_COMPARISON_ROWS,
  PRICING_PLANS,
} from "@/frontend/lib/site-content";

export default function PricingPage() {
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  function openModal(plan: string | null = null) {
    setSelectedPlan(plan);
    setModalOpen(true);
  }

  return (
    <PublicPageShell>
      {/* Pricing Header & 4-Tier Cards */}
      <section className="py-8 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#F8DE22] mb-2">
            Transparent Pricing
          </p>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white">
            Invest in Your Future
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 mt-3 mb-8 max-w-2xl mx-auto">
            Start free with Discovery Week. Upgrade anytime within 14 days by paying only the difference.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5 items-stretch">
            {PRICING_PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`glass-panel p-5 sm:p-6 rounded-3xl relative overflow-hidden flex flex-col justify-between text-left transition-all duration-300 ${
                  plan.featured
                    ? "border-[#03AED2]/50 shadow-[0_0_38px_-16px_rgba(3,174,210,0.4)]"
                    : plan.badge === "BEST VALUE"
                    ? "border-[#F8DE22]/40 shadow-[0_0_38px_-18px_rgba(248,222,34,0.3)]"
                    : "border-white/10 hover:border-white/25"
                }`}
              >
                {(plan.featured || plan.badge === "BEST VALUE") && (
                  <div
                    className="absolute top-0 left-0 w-full h-[3px]"
                    style={{
                      background: plan.featured
                        ? "linear-gradient(90deg,#03AED2 0%,#F45B26 100%)"
                        : "linear-gradient(90deg,#F8DE22 0%,#F45B26 50%,#D12052 100%)",
                    }}
                  />
                )}

                <div>
                  <div className="flex items-start justify-between gap-2 mb-3 min-h-[26px]">
                    <h2 className="text-lg font-extrabold text-white leading-tight">
                      {plan.name}
                    </h2>
                    {plan.badge && (
                      <span
                        className="shrink-0 px-2 py-0.5 rounded-full text-[9px] font-black tracking-wide text-zinc-950"
                        style={{ backgroundColor: plan.accent }}
                      >
                        {plan.badge}
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-1 mb-1">
                    <span className="text-3xl sm:text-[2.1rem] font-black text-white">
                      {plan.price}
                    </span>
                    <span className="text-xs sm:text-sm text-zinc-400 font-medium">
                      {plan.period}
                    </span>
                  </div>
                  <p className="text-xs font-semibold" style={{ color: plan.accent }}>
                    {plan.sublabel}
                  </p>
                  <p className="text-[11px] text-zinc-500 mt-1 mb-5 min-h-[16px]">
                    {plan.extraNote ?? ""}
                  </p>

                  <ul className="space-y-2.5 mb-6 text-[13px] text-zinc-200">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <span
                          className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 text-[10px] font-black mt-0.5"
                          style={{
                            backgroundColor: `${plan.accent}1f`,
                            color: plan.accent,
                          }}
                        >
                          ✓
                        </span>
                        <span className="leading-snug">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => openModal(`${plan.name} (${plan.price} ${plan.period})`)}
                  className={`block w-full text-center py-3 rounded-2xl text-xs sm:text-sm font-extrabold transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] cursor-pointer ${
                    plan.featured
                      ? "bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] hover:brightness-110 text-white shadow-[0_10px_24px_-6px_rgba(244,91,38,0.45)]"
                      : plan.badge === "BEST VALUE"
                      ? "bg-[#F8DE22] hover:brightness-105 text-[#060608]"
                      : "bg-white/5 hover:bg-white/10 text-white border border-white/15"
                  }`}
                >
                  Join Discovery Week
                </button>
              </div>
            ))}
          </div>

          <p className="text-[11px] sm:text-xs text-zinc-500 mt-5 max-w-3xl mx-auto">
            14-day upgrade credit (pay only the difference) • 7-day satisfaction switch/refund • 10% sibling discount • *Primary Mentor owns 2 monthly 1-on-1 calls; extra private 1-on-1 subject coaching: +₹199/mo.
          </p>
        </div>
      </section>

      {/* Full Comparison Table */}
      <section className="py-8 sm:py-10 bg-[#09090c] border-y border-white/5">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 md:px-8">
          <h2 className="text-xl sm:text-2xl font-extrabold text-white text-center mb-6">
            Full Plan Comparison &amp; Pause Rules
          </h2>
          <div className="rounded-2xl border border-white/10 bg-[#0d0d14] overflow-x-auto text-left">
            <table className="w-full min-w-[640px] text-xs sm:text-[13px]">
              <thead className="border-b border-white/10 text-zinc-400 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 pl-4 pr-3 font-bold">Feature</th>
                  <th className="py-3 px-3 font-bold">1 Month</th>
                  <th className="py-3 px-3 font-bold text-[#03AED2]">3 Months</th>
                  <th className="py-3 px-3 font-bold text-[#F45B26]">6 Months</th>
                  <th className="py-3 pl-3 pr-4 font-bold text-[#F8DE22]">1 Year</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-zinc-300">
                {PLAN_COMPARISON_ROWS.map((row) => (
                  <tr key={row[0]}>
                    <td className="py-2.5 pl-4 pr-3 font-semibold text-white">{row[0]}</td>
                    <td className="py-2.5 px-3">{row[1]}</td>
                    <td className="py-2.5 px-3">{row[2]}</td>
                    <td className="py-2.5 px-3">{row[3]}</td>
                    <td className="py-2.5 pl-3 pr-4 font-semibold text-[#F8DE22]">{row[4]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="scroll-mt-20 py-8 sm:py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 md:px-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white text-center mb-6">
            Frequently Asked Questions
          </h2>
          <div className="divide-y divide-white/10 border-y border-white/10">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full py-4 flex items-center justify-between gap-4 text-left cursor-pointer group"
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
