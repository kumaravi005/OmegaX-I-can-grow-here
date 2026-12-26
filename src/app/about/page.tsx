import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { PublicPageShell } from "@/frontend/components/PublicPageShell";

export default function AboutPage() {
  return (
    <PublicPageShell>
      {/* Hero / Story */}
      <section className="py-10 sm:py-12 border-b border-white/5 bg-[#09090c]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#F8DE22] mb-3">
                About OmegaX
              </p>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-5 leading-tight">
                Built so small-town students don&apos;t figure out the future alone.
              </h1>
              <p className="text-sm sm:text-base text-zinc-400 leading-relaxed mb-4">
                OmegaX is a fully online mentorship platform for students aiming for Engineering, Medical, General Competitions, Defence, Board exams, or building real-world skills. Most students in tier-2 and tier-3 towns never lack intelligence or hard work — they lack someone who has walked the path ahead of them.
              </p>
              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                Here, engineers, doctors, PCMB &amp; Arts experts, and experienced teachers guide students virtually with weekly habits, clear roadmaps, and honest feedback so they can <strong className="text-white">look beyond limits</strong>.
              </p>
            </div>

            <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-white/10 pt-6 lg:pt-0 lg:pl-10 space-y-5">
              {[
                {
                  value: "Class 8–12",
                  label: "Focused on the years where career direction and habits matter most",
                },
                {
                  value: "CBSE & BSEB",
                  label: "Structured around Indian school schedules and parent expectations",
                },
                {
                  value: "100% Virtual",
                  label: "Live calls, subject doubt chats, and cohort groups from anywhere in India",
                },
              ].map((stat) => (
                <div
                  key={stat.value}
                  className="border-b border-white/10 pb-4 last:border-b-0 last:pb-0"
                >
                  <p className="text-xl font-extrabold text-[#F8DE22]">{stat.value}</p>
                  <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Tracks Covered */}
      <section className="py-10 sm:py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 md:px-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2">
            Mentorship Across Every Major Path
          </h2>
          <p className="text-sm text-zinc-400 mb-6 max-w-2xl">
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
                className="rounded-2xl border border-white/10 bg-[#0d0d14] p-5"
              >
                <h3 className="text-sm sm:text-base font-bold text-white mb-1.5">
                  {track.title}
                </h3>
                <p className="text-xs sm:text-[13px] text-zinc-400 leading-relaxed">
                  {track.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/mentors"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F8DE22] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#060608] hover:brightness-105 transition"
            >
              Meet Our Mentors
              <ChevronRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-white/5 transition"
            >
              Book Free Clarity Session
            </Link>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}
