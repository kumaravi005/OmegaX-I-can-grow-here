import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function PrivacyPage() {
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
          Privacy Policy
        </h1>
        <p className="text-xs text-zinc-500">Last updated: December 2026</p>

        <section className="glass-panel rounded-3xl p-6 sm:p-8 space-y-5 text-sm leading-relaxed text-zinc-300 border border-white/10">
          <p>
            OmegaX collects only the information needed to run our mentorship program for students (classes 8–12): name, mobile number, class level, school, city, task submissions, and mentor chat messages.
          </p>
          <p>
            <strong className="text-white">Safe Communication:</strong> In-platform chats are text-only between assigned students and mentors and may be reviewed by the Core Admin solely for student safety.
          </p>
          <p>
            <strong className="text-white">Data Security:</strong> All records and task attachments are protected by strict role-based Row-Level Security so students only see their own progress and assigned mentor feedback.
          </p>
          <p>
            We never sell student data to third parties. To request account or data removal, contact the OmegaX Core Admin.
          </p>
        </section>
      </div>
    </main>
  );
}
