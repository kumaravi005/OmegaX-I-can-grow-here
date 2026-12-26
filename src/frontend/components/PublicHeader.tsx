"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calendar,
  ChevronRight,
  Info,
  LogIn,
  Phone,
  Tag,
  Users,
} from "lucide-react";
import { PUBLIC_NAV_ITEMS } from "@/frontend/lib/site-content";

const MOBILE_ICONS: Record<string, typeof Calendar> = {
  "/program": Calendar,
  "/about": Info,
  "/mentors": Users,
  "/pricing": Tag,
  "/contact": Phone,
};

export function PublicHeader() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isMobileMenuOpen]);

  return (
    <nav className="fixed top-0 w-full z-50 bg-[#F8DE22] border-b border-[#060608]/10 shadow-[0_2px_16px_-4px_rgba(248,222,34,0.22)] transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 h-14 sm:h-16 md:h-20 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex flex-col items-center w-fit leading-none"
        >
          <span className="text-[24px] sm:text-[28px] font-black tracking-tighter text-[#060608] leading-[0.95] whitespace-nowrap">
            Omega<span className="text-[#D12052]">X</span>
          </span>
          <span className="text-[6.5px] sm:text-[7.5px] font-semibold uppercase tracking-[0.12em] text-[#060608]/80 mt-[5px] whitespace-nowrap">
            Look Beyond Limits
          </span>
        </Link>

        {/* Desktop Menu + Sign In */}
        <div className="hidden md:flex items-center gap-3">
          <div className="flex items-center gap-1" role="navigation" aria-label="Main navigation">
            {PUBLIC_NAV_ITEMS.map((item) => {
              const isActive =
                pathname === item.href ||
                pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative px-3 py-1.5 text-[13.5px] font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#060608]/40 rounded-md ${
                    isActive
                      ? "text-[#060608]"
                      : "text-[#060608]/70 hover:text-[#060608]"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      className="absolute left-3 right-3 -bottom-0.5 h-[2px] rounded-full bg-[#060608]"
                      aria-hidden="true"
                    />
                  )}
                </Link>
              );
            })}
          </div>

          <span className="h-5 w-px bg-[#060608]/15 mx-1.5" aria-hidden="true" />

          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 bg-[#060608] text-white hover:bg-[#1a1a22] px-5 py-2 rounded-full text-[13.5px] font-bold tracking-[-0.01em] transition-all duration-200 hover:-translate-y-[1px] active:translate-y-0 active:scale-[0.98] shadow-[0_4px_12px_rgba(6,6,8,0.2)] hover:shadow-[0_6px_16px_rgba(6,6,8,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#060608]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8DE22]"
          >
            <LogIn className="h-3.5 w-3.5 text-[#F8DE22]" />
            Sign In
          </Link>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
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

      {/* Mobile Backdrop */}
      {isMobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 top-14 sm:top-16 z-40 bg-black/55 backdrop-blur-[2px]"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile Compact Dropdown */}
      <div
        className={`md:hidden fixed top-[64px] sm:top-[72px] right-4 z-50 w-60 max-w-[calc(100vw-2rem)] rounded-2xl bg-[#0b0b10]/95 backdrop-blur-xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.75)] transition-all duration-200 origin-top-right ${
          isMobileMenuOpen
            ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
            : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
        }`}
      >
        <div className="flex flex-col p-2" role="navigation" aria-label="Mobile navigation">
          {PUBLIC_NAV_ITEMS.map((item) => {
            const Icon = MOBILE_ICONS[item.href] ?? Info;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium active:scale-[0.98] transition ${
                  isActive
                    ? "bg-white/10 text-[#F8DE22]"
                    : "text-zinc-200 hover:bg-white/[0.08] hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 transition-colors ${
                      isActive ? "text-[#F8DE22]" : "text-zinc-500 group-hover:text-[#F8DE22]"
                    }`}
                  />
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
        </div>
      </div>
    </nav>
  );
}
