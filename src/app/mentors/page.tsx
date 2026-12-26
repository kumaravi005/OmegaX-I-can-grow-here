import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { PublicPageShell } from "@/frontend/components/PublicPageShell";
import { MENTORS } from "@/frontend/lib/site-content";

export default function MentorsPage() {
  return (
    <PublicPageShell>
      <section className="py-8 sm:py-10 border-b border-white/5 bg-[#09090c]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 md:px-8 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#F8DE22] mb-2">
            Our Mentors
          </p>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white">
            Meet Our Mentors
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 mt-3 max-w-2xl mx-auto leading-relaxed">
            Real educators, subject experts, and working engineers guiding small-town students across PCMB, Arts, Software, Data, and AI/ML.
          </p>
        </div>
      </section>

      <section className="py-8 sm:py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 md:px-8 space-y-5 sm:space-y-6">
          {MENTORS.map((mentor, i) => {
            const isReversed = i % 2 === 0;
            return (
              <div
                key={mentor.name}
                className={`glass-panel rounded-2xl sm:rounded-3xl flex items-stretch relative overflow-hidden group transition-all duration-300 hover:bg-white/[0.03] ${
                  isReversed ? "flex-row-reverse" : "flex-row"
                }`}
                style={{
                  borderColor: `${mentor.color}30`,
                  boxShadow: `0 0 30px -18px ${mentor.color}28`,
                }}
              >
                <div
                  className={`absolute -top-12 ${isReversed ? "-left-12" : "-right-12"} w-32 h-32 rounded-full blur-[50px] opacity-20 pointer-events-none`}
                  style={{ backgroundColor: mentor.color }}
                />

                <div
                  className={`relative z-10 w-[40%] sm:w-[220px] md:w-[245px] min-h-[210px] sm:min-h-[265px] shrink-0 overflow-hidden ${
                    mentor.cutout
                      ? "bg-[radial-gradient(circle_at_50%_30%,rgba(3,174,210,0.22),#0e1118_78%)]"
                      : ""
                  }`}
                >
                  <Image
                    src={mentor.photo}
                    alt={mentor.name}
                    fill
                    sizes="(max-width: 640px) 40vw, (max-width: 768px) 220px, 245px"
                    className={`${mentor.imageClass} transition-transform duration-300 pointer-events-none`}
                  />
                </div>

                <div className="relative z-10 flex-1 min-w-0 text-left flex flex-col justify-center p-4 sm:p-7">
                  <h2 className="text-lg sm:text-2xl font-extrabold text-white leading-tight mb-1">
                    {mentor.name}
                  </h2>
                  <p
                    className="text-xs sm:text-sm font-semibold tracking-wide mb-2.5"
                    style={{ color: mentor.color }}
                  >
                    {mentor.role}
                  </p>
                  <p className="text-zinc-400 text-xs sm:text-sm md:text-[15px] leading-relaxed">
                    {mentor.bio}
                  </p>
                  <div className="flex items-center gap-1.5 text-zinc-400 text-[11px] sm:text-xs mt-2.5">
                    <svg className="w-3.5 h-3.5 text-zinc-500 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span>{mentor.location}</span>
                  </div>
                </div>
              </div>
            );
          })}

          <div className="pt-4 text-center">
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 rounded-full bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] hover:brightness-110 px-6 py-3 text-sm font-extrabold text-white transition"
            >
              Get Matched With a Mentor
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}
