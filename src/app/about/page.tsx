import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PublicPageShell } from "@/frontend/components/PublicPageShell";

export default function AboutPage() {
  return (
    <PublicPageShell>
      {/* Hero / Story */}
      <section className="py-12 sm:py-16 bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 mb-3">
                About OmegaX
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-slate-950 mb-5 leading-tight">
                Built so small-town students don&apos;t figure out the future alone.
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-4">
                OmegaX is a fully online mentorship platform for students aiming for Engineering, Medical, General Competitions, Defence, Board exams, or building real-world skills. Most students in tier-2 and tier-3 towns never lack intelligence or hard work — they lack someone who has walked the path ahead of them.
              </p>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                Here, engineers, doctors, PCMB &amp; Arts experts, and experienced teachers guide students virtually with weekly habits, clear roadmaps, and honest feedback so they can <strong className="text-slate-950">look beyond limits</strong>.
              </p>
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-xs">
              {[
                {
                  value: "Class 8–12",
                  label: "Focused on the years where career direction and study habits matter most.",
                },
                {
                  value: "CBSE & BSEB",
                  label: "Structured around Indian school calendars and parent expectations.",
                },
                {
                  value: "100% Virtual",
                  label: "1-on-1 calls, subject doubt chats, and focused peer cohorts from home.",
                },
              ].map((stat) => (
                <div
                  key={stat.value}
                  className="border-b border-slate-100 pb-4 last:border-b-0 last:pb-0"
                >
                  <p className="text-lg font-bold text-slate-950">{stat.value}</p>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-relaxed">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Tracks Covered */}
      <section className="py-12 sm:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 mb-2">
            Mentorship across every major path
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mb-8 max-w-2xl">
            Students are grouped with peers sharing the same class band and goal — never dumped into one noisy crowd.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { title: "Board Excellence (10th & 12th)", desc: "Separate CBSE & BSEB cohorts with subject-wise mentors and Exam Sprint revision mode." },
              { title: "Engineering & Tech", desc: "Foundation math, logical thinking, coding clarity, and JEE / future tech roadmaps." },
              { title: "Medical & Allied Health", desc: "PCMB discipline, NEET habit loops, and balanced school-exam guidance." },
              { title: "General Competitions", desc: "Arts, GK, reasoning, and steady exam preparation led by mentors who cleared them." },
              { title: "Defence (NDA & More)", desc: "Academic focus, routine building, communication confidence, and interview readiness." },
              { title: "Skill & Career Explorer", desc: "For Class 8–10 students discovering strengths, English speaking, and modern careers." },
            ].map((track) => (
              <div
                key={track.title}
                className="rounded-xl border border-slate-200 bg-white p-5 hover:border-slate-300 transition"
              >
                <h3 className="text-sm sm:text-base font-bold text-slate-950 mb-1.5">
                  {track.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {track.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Link
              href="/mentors"
              className="inline-flex items-center gap-2 rounded-lg bg-slate-950 hover:bg-slate-800 px-5 py-2.5 text-sm font-semibold text-white transition"
            >
              Meet Our Mentors
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-5 py-2.5 text-sm font-semibold text-slate-800 transition"
            >
              Book Free Clarity Session
            </Link>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}
