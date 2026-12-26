import type { ReactNode } from "react";
import { PublicHeader } from "@/frontend/components/PublicHeader";
import { PublicFooter } from "@/frontend/components/PublicFooter";

export function PublicPageShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen bg-[#060608] text-zinc-100 selection:bg-[#03AED2]/30 overflow-x-clip w-full max-w-full relative">
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-[#03AED2]/5 rounded-full blur-[150px] pointer-events-none -z-20" />
      <div className="absolute bottom-0 left-1/3 w-[700px] h-[700px] bg-[#D12052]/5 rounded-full blur-[200px] pointer-events-none -z-20" />
      <PublicHeader />
      <main className="flex-1 pt-14 sm:pt-16 md:pt-20">{children}</main>
      <PublicFooter />
    </div>
  );
}
