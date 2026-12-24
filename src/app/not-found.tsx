import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#060608] text-zinc-100 flex items-center justify-center px-4">
      <div className="glass-panel max-w-md w-full rounded-3xl p-8 text-center">
        <p className="text-6xl font-black text-transparent bg-clip-text bg-[linear-gradient(90deg,#F8DE22_0%,#F45B26_50%,#D12052_100%)] mb-3">
          404
        </p>
        <h1 className="text-2xl font-extrabold mb-2">Page not found</h1>
        <p className="text-sm text-zinc-400 mb-6">
          The page you are looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          href="/"
          className="inline-flex rounded-xl bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] px-6 py-2.5 text-sm font-bold text-white hover:brightness-110"
        >
          Back to Home
        </Link>
      </div>
    </main>
  );
}
