import type { ReactNode } from "react";
import { PublicHeader } from "@/frontend/components/PublicHeader";
import { PublicFooter } from "@/frontend/components/PublicFooter";

export function PublicPageShell({ children }: { children: ReactNode }) {
  return (
    <div className="light-portal flex flex-col min-h-screen bg-white text-slate-900 selection:bg-[#F8DE22]/40 selection:text-slate-900 overflow-x-clip w-full max-w-full relative">
      <PublicHeader />
      <main className="flex-1 pt-16 md:pt-[72px]">{children}</main>
      <PublicFooter />
    </div>
  );
}
