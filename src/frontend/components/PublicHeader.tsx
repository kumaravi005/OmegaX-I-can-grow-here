"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  Calendar,
  ChevronRight,
  Info,
  LogIn,
  Menu,
  Phone,
  Tag,
  Users,
  X,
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
    <header className="fixed top-0 w-full z-50 bg-[#F8DE22] border-b border-black/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-[72px] flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex flex-col items-center w-fit leading-none shrink-0"
        >
          <span className="text-[24px] sm:text-[26px] font-black tracking-tighter text-slate-950 leading-[0.95] whitespace-nowrap">
            Omega<span className="text-[#D12052]">X</span>
          </span>
          <span className="text-[6.5px] sm:text-[7px] font-bold uppercase tracking-[0.14em] text-slate-900/75 mt-[4px] whitespace-nowrap">
            Look Beyond Limits
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav
          className="hidden md:flex items-center gap-1"
          aria-label="Main navigation"
        >
          {PUBLIC_NAV_ITEMS.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative px-3.5 py-2 text-[13.5px] font-semibold transition-colors rounded-lg ${
                  isActive
                    ? "text-slate-950"
                    : "text-slate-900/70 hover:text-slate-950 hover:bg-black/[0.04]"
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute left-3.5 right-3.5 bottom-0.5 h-[2px] rounded-full bg-slate-950"
                    aria-hidden="true"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[13.5px] font-semibold text-slate-950 hover:bg-black/[0.05] transition"
          >
            <LogIn className="h-3.5 w-3.5" />
            Sign In
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 bg-slate-950 text-white hover:bg-slate-800 px-4 py-2 rounded-lg text-[13.5px] font-semibold transition shadow-xs"
          >
            Start Free
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="md:hidden p-2 rounded-lg text-slate-950 hover:bg-black/[0.06] transition"
          aria-label="Toggle navigation menu"
        >
          {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Backdrop */}
      {isMobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 top-16 z-40 bg-slate-900/30 backdrop-blur-[2px]"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile Dropdown */}
      <div
        className={`md:hidden fixed top-[72px] right-4 left-4 z-50 rounded-2xl bg-white border border-slate-200 shadow-2xl transition-all duration-200 origin-top ${
          isMobileMenuOpen
            ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
            : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
        }`}
      >
        <div className="flex flex-col p-2.5" role="navigation" aria-label="Mobile navigation">
          {PUBLIC_NAV_ITEMS.map((item) => {
            const Icon = MOBILE_ICONS[item.href] ?? Info;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-slate-100 text-slate-950 font-semibold"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 ${
                      isActive ? "text-slate-950" : "text-slate-400"
                    }`}
                  />
                  {item.label}
                </span>
                <ChevronRight className="h-4 w-4 text-slate-300" />
              </Link>
            );
          })}

          <div className="my-2 border-t border-slate-100" />

          <div className="grid grid-cols-2 gap-2 p-1">
            <Link
              href="/login"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-50"
            >
              <LogIn className="h-4 w-4" />
              Sign In
            </Link>
            <Link
              href="/contact"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-950 px-3 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Start Free
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
