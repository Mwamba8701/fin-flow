export function Topbar() {
  return (
    <header className="flex flex-col gap-4 rounded-[28px] border border-white/10 bg-panel/80 p-6 backdrop-blur lg:flex-row lg:items-center lg:justify-between">
      <div>
        <p className="text-xs uppercase tracking-[0.35em] text-muted">
          Operations Center
        </p>
        <h2 className="mt-2 text-3xl font-semibold text-white">
          Payments visibility at a glance
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-panelAlt px-4 py-3">
          <p className="text-xs uppercase tracking-[0.2em] text-muted">
            Region
          </p>
          <p className="mt-1 text-sm font-medium text-white">Nairobi</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-panelAlt px-4 py-3">
          <p className="text-xs uppercase tracking-[0.2em] text-muted">
            Rail Health
          </p>
          <p className="mt-1 text-sm font-medium text-accent">Nominal</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-panelAlt px-4 py-3 col-span-2 sm:col-span-1">
          <p className="text-xs uppercase tracking-[0.2em] text-muted">
            SLA Risk
          </p>
          <p className="mt-1 text-sm font-medium text-white">Low</p>
        </div>
      </div>
    </header>
  );
}
