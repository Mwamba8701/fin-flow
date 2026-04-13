import type { ChartPoint } from "../types/api";

interface BarChartProps {
  data: ChartPoint[];
}

export function BarChart({ data }: BarChartProps) {
  const max = Math.max(...data.map((item) => item.value), 1);

  return (
    <div className="grid gap-4">
      {data.map((item) => (
        <div
          key={item.label}
          className="grid grid-cols-[56px_1fr_72px] items-center gap-3"
        >
          <span className="text-xs uppercase tracking-[0.2em] text-muted">
            {item.label}
          </span>
          <div className="h-3 rounded-full bg-white/5">
            <div
              className="h-3 rounded-full bg-gradient-to-r from-cyan-400 via-emerald-300 to-accent"
              style={{ width: `${(item.value / max) * 100}%` }}
            />
          </div>
          <span className="text-right text-sm text-slate-200">
            {item.value.toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  );
}
