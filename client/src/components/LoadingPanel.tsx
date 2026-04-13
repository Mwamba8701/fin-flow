export function LoadingPanel() {
  return (
    <div className="rounded-[28px] border border-white/10 bg-panel/80 p-10">
      <div className="h-5 w-40 animate-pulse rounded-full bg-white/10" />
      <div className="mt-6 grid gap-4">
        <div className="h-20 animate-pulse rounded-3xl bg-white/5" />
        <div className="h-20 animate-pulse rounded-3xl bg-white/5" />
        <div className="h-20 animate-pulse rounded-3xl bg-white/5" />
      </div>
    </div>
  );
}
