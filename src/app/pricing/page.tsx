"use client";

import { useState } from "react";
import { Check, ChevronDown, ShieldCheck } from "lucide-react";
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
      <section className="py-10 sm:py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 mb-2">
            Simple Pricing
          </p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-950">
            Plans built for Indian families
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-3 mb-10 max-w-2xl mx-auto">
            Start free with Discovery Week. Upgrade anytime within 14 days by paying only the difference.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5 items-stretch">
            {PRICING_PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`rounded-2xl p-6 flex flex-col justify-between text-left transition ${
                  plan.featured
                    ? "bg-white border-2 border-slate-950 shadow-lg"
                    : "bg-white border border-slate-200 hover:border-slate-300"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3 min-h-[24px]">
                    <h2 className="text-lg font-bold text-slate-950 leading-tight">
                      {plan.name}
                    </h2>
                    {plan.badge && (
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide ${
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
                    <span className="text-3xl sm:text-[2.1rem] font-bold tracking-tight text-slate-950 tabular-nums">
                      {plan.price}
                    </span>
                    <span className="text-xs sm:text-sm text-slate-500 font-medium">
                      {plan.period}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-emerald-700 mt-1">
                    {plan.sublabel}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1 mb-5 min-h-[16px]">
                    {plan.extraNote ?? ""}
                  </p>

                  <ul className="space-y-2.5 mb-6 pt-4 border-t border-slate-100 text-[13px] text-slate-700">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span className="leading-snug">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => openModal(`${plan.name} (${plan.price} ${plan.period})`)}
                  className={`block w-full text-center py-2.5 rounded-lg text-sm font-semibold transition cursor-pointer ${
                    plan.featured
                      ? "bg-slate-950 text-white hover:bg-slate-800"
                      : "bg-slate-100 text-slate-900 hover:bg-slate-200"
                  }`}
                >
                  Join Discovery Week
                </button>
              </div>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              7-day satisfaction switch / refund
            </span>
            <span>14-day upgrade credit</span>
            <span>10% sibling discount</span>
            <span>*Extra private 1-on-1 subject: +₹199/mo</span>
          </div>
        </div>
      </section>

      {/* Full Comparison Table */}
      <section className="py-10 sm:py-14 bg-slate-50 border-y border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-950 text-center mb-6">
            Full plan comparison &amp; pause rules
          </h2>
          <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto text-left shadow-xs">
            <table className="w-full min-w-[640px] text-xs sm:text-[13px]">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 pl-5 pr-3 font-semibold">Feature</th>
                  <th className="py-3 px-3 font-semibold">1 Month</th>
                  <th className="py-3 px-3 font-semibold text-slate-950">3 Months</th>
                  <th className="py-3 px-3 font-semibold">6 Months</th>
                  <th className="py-3 pl-3 pr-5 font-semibold text-slate-950">1 Year</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {PLAN_COMPARISON_ROWS.map((row) => (
                  <tr key={row[0]}>
                    <td className="py-3 pl-5 pr-3 font-semibold text-slate-950">
                      {row[0]}
                    </td>
                    <td className="py-3 px-3">{row[1]}</td>
                    <td className="py-3 px-3 font-medium text-slate-900">{row[2]}</td>
                    <td className="py-3 px-3">{row[3]}</td>
                    <td className="py-3 pl-3 pr-5 font-semibold text-emerald-700">
                      {row[4]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="scroll-mt-20 py-10 sm:py-14 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 text-center mb-6">
            Frequently asked questions
          </h2>
          <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-200">
            {FAQ_ITEMS.map((item, idx) => {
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
