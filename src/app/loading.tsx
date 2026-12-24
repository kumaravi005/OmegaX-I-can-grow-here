export default function Loading() {
  return (
    <div className="min-h-screen bg-[#060608] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="h-9 w-9 rounded-full border-2 border-white/10 border-t-[#F45B26] animate-spin" />
        <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
          Loading OmegaX
        </p>
      </div>
    </div>
  );
}
