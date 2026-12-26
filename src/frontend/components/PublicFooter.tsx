import Link from "next/link";
import {
  CONTACT_PHONE_DISPLAY,
  TEL_URL,
  WHATSAPP_URL,
} from "@/frontend/lib/site-content";

export function PublicFooter() {
  return (
    <footer className="bg-[#0B1220] border-t-2 border-[#F8DE22] pt-9 pb-6 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pb-7 text-left">
          {/* Column 1 (Left): OmegaX Logo + About */}
          <div className="lg:col-span-4 space-y-3">
            <Link
              href="/"
              className="inline-flex flex-col items-center w-fit leading-none"
            >
              <span className="text-[30px] font-black tracking-tighter text-white leading-[0.95] whitespace-nowrap">
                Omega<span className="text-[#D12052]">X</span>
              </span>
              <span className="text-[8px] font-semibold uppercase tracking-[0.12em] text-slate-400 mt-[5px] whitespace-nowrap">
                Look Beyond Limits
              </span>
            </Link>
            <p className="text-[#94A3B8] text-xs sm:text-sm leading-relaxed max-w-sm">
              OmegaX is a fully online mentorship platform for students aiming for Engineering, Medical, General Competitions, Defence, Board exams, or skill building. Here, engineers, doctors, PCMB &amp; Arts experts, and experienced teachers guide students virtually across every field.
            </p>
          </div>

          {/* Column 2: Explore */}
          <div className="lg:col-span-3">
            <h5 className="text-xs font-bold text-[#F8DE22] uppercase tracking-wider mb-3">
              Explore
            </h5>
            <ul className="space-y-2">
              {[
                { label: "Program", href: "/program" },
                { label: "About", href: "/about" },
                { label: "Mentors", href: "/mentors" },
                { label: "Pricing", href: "/pricing" },
                { label: "FAQs", href: "/pricing#faq" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-[#CBD5E1] hover:text-white transition-colors duration-200 text-sm font-medium"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: For You */}
          <div className="lg:col-span-2">
            <h5 className="text-xs font-bold text-[#F8DE22] uppercase tracking-wider mb-3">
              For You
            </h5>
            <ul className="space-y-2">
              {[
                { label: "Students", href: "/student" },
                { label: "Mentors", href: "/mentors" },
                { label: "Sign In", href: "/login" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-[#CBD5E1] hover:text-[#F8DE22] transition-colors duration-200 text-sm font-medium"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className="lg:col-span-3">
            <h5 className="text-xs font-bold text-[#F8DE22] uppercase tracking-wider mb-3">
              Contact
            </h5>
            <div className="space-y-2 text-sm text-[#CBD5E1]">
              <p className="font-bold text-white">OmegaX Mentorship</p>
              <p className="pt-1">
                <a
                  href={TEL_URL}
                  className="hover:text-white transition-colors font-medium"
                >
                  {CONTACT_PHONE_DISPLAY}
                </a>
              </p>
              <p>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#25D366] transition-colors font-medium"
                >
                  WhatsApp: {CONTACT_PHONE_DISPLAY}
                </a>
              </p>
              <p className="pt-0.5">
                <Link
                  href="/contact"
                  className="text-[#F8DE22] hover:underline font-semibold text-xs"
                >
                  Book Free Clarity Session →
                </Link>
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#94A3B8] font-medium">
          <p>© 2026 OmegaX Ecosystem. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
