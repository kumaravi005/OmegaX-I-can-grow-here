import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, MapPin } from "lucide-react";
import { PublicPageShell } from "@/frontend/components/PublicPageShell";
import { MENTORS } from "@/frontend/lib/site-content";

export default function MentorsPage() {
  return (
    <PublicPageShell>
      <section className="py-10 sm:py-14 bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 mb-2">
            Faculty &amp; Mentors
          </p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-950">
            Meet our mentors
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-3 max-w-2xl mx-auto leading-relaxed">
            Real educators, subject experts, and working engineers guiding small-town students across PCMB, Arts, Software, Data, and AI/ML.
          </p>
        </div>
      </section>

      <section className="py-10 sm:py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          {MENTORS.map((mentor, i) => {
            const isReversed = i % 2 === 0;
            return (
              <div
                key={mentor.name}
                className={`rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-md transition flex items-stretch group ${
                  isReversed ? "flex-row-reverse" : "flex-row"
                }`}
              >
                <div
                  className={`relative w-[40%] sm:w-[220px] md:w-[245px] min-h-[210px] sm:min-h-[255px] shrink-0 overflow-hidden ${
                    mentor.cutout
                      ? "bg-[radial-gradient(circle_at_50%_30%,#1e293b,#0f172a_78%)]"
                      : "bg-slate-100"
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

                <div className="flex-1 min-w-0 text-left flex flex-col justify-center p-5 sm:p-7">
                  <div className="flex items-center gap-1.5 mb-1">
                    <h2 className="text-lg sm:text-2xl font-bold text-slate-950 leading-tight">
                      {mentor.name}
                    </h2>
                    <BadgeCheck className="h-5 w-5 text-emerald-600 shrink-0" />
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-slate-600 mb-3">
                    {mentor.role}
                  </p>
                  <p className="text-slate-600 text-xs sm:text-sm md:text-[15px] leading-relaxed">
                    {mentor.bio}
                  </p>
                  <p className="flex items-center gap-1.5 text-slate-400 text-xs mt-3 pt-3 border-t border-slate-100">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span>{mentor.location}</span>
                  </p>
                </div>
              </div>
            );
          })}

          <div className="pt-6 text-center">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-lg bg-slate-950 hover:bg-slate-800 px-6 py-3 text-sm font-semibold text-white transition"
            >
              Get matched with a mentor
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}
