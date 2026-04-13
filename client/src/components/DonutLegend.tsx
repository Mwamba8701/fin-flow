import type { ChartPoint } from "../types/api";

const colors = ["bg-accent", "bg-cyan-400", "bg-indigo-400", "bg-amber-400"];

interface DonutLegendProps {
  data: ChartPoint[];
}

export function DonutLegend({ data }: DonutLegendProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="space-y-4">
      <div className="mx-auto flex h-44 w-44 items-center justify-center rounded-full border-[18px] border-white/10 bg-panelAlt text-center">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-muted">Mix</p>
          <p className="mt-2 text-3xl font-semibold text-white">{total}%</p>
        </div>
      </div>

      <div className="space-y-3">
        {data.map((item, index) => (
          <div
            key={item.label}
            className="flex items-center justify-between rounded-2xl bg-panelAlt px-4 py-3"
          >
            <div className="flex items-center gap-3">
              <span
                className={`h-3 w-3 rounded-full ${colors[index % colors.length]}`}
              />
              <span className="text-sm text-slate-200">{item.label}</span>
            </div>
            <span className="text-sm font-medium text-white">
              {item.value}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
