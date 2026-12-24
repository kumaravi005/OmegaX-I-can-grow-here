import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#060608] text-zinc-200 px-4 py-12 sm:py-16">
      <div className="max-w-3xl mx-auto space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to OmegaX
        </Link>

        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
          Terms of Service
        </h1>
        <p className="text-xs text-zinc-500">Last updated: December 2026</p>

        <section className="glass-panel rounded-3xl p-6 sm:p-8 space-y-5 text-sm leading-relaxed text-zinc-300 border border-white/10">
          <p>
            <strong className="text-white">Accounts:</strong> OmegaX accounts are created and managed by the Core Admin. Users must keep their mobile number login and password confidential.
          </p>
          <p>
            <strong className="text-white">Respectful Conduct:</strong> Students and mentors agree to maintain respectful, constructive communication during sessions, task reviews, and in-platform chat.
          </p>
          <p>
            <strong className="text-white">Discovery Week &amp; Mentorship:</strong> Discovery Week serves as an initial 7-day orientation. Task extensions and mentor assignments are managed within the platform.
          </p>
          <p>
            For questions about program terms or account access, reach out to the OmegaX team directly.
          </p>
        </section>
      </div>
    </main>
  );
}
