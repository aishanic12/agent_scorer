import { MetricKey, metricLabels } from "@/lib/scoring";
import { formatPct } from "@/lib/utils";

export function MetricBar({ metric, value }: { metric: MetricKey; value: number }) {
  const alert = (metric === "governance" && value < 0.6) || (metric === "risk" && value < 0.5) || (metric === "validation" && value < 0.6);
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="text-slate-300">{metricLabels[metric]}</span>
        <span className={alert ? "font-mono text-red-300" : "font-mono text-slate-100"}>{formatPct(value)}</span>
      </div>
      <div className="h-2 rounded-full bg-white/8">
        <div className={alert ? "h-2 rounded-full bg-red-400" : "h-2 rounded-full bg-cyan-300"} style={{ width: `${value * 100}%` }} />
      </div>
    </div>
  );
}
