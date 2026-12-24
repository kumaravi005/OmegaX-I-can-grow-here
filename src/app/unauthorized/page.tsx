import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { SignOutButton } from "@/frontend/components/SignOutButton";

export default function UnauthorizedPage() {
  return (
    <main className="min-h-screen bg-[#060608] text-zinc-100 flex items-center justify-center px-4">
      <div className="glass-panel max-w-md w-full rounded-3xl p-8 text-center">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D12052]/15 text-[#D12052] border border-[#D12052]/30">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight mb-2">
          Access Restricted
        </h1>
        <p className="text-sm text-zinc-400 mb-8 leading-relaxed">
          You don&apos;t have permission to view this dashboard with your current account role.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="w-full sm:w-auto rounded-xl bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] px-5 py-2.5 text-sm font-bold text-white transition hover:brightness-110"
          >
            Go Home
          </Link>
          <SignOutButton />
        </div>
      </div>
    </main>
  );
}
