import { AlertTriangle } from "lucide-react";
import { metricLabels } from "@/lib/scoring";

export function ComplianceAlert({ failures }: { failures: string[] }) {
  if (!failures.length) return null;
  return (
    <div className="rounded-lg border border-red-400/30 bg-red-500/10 p-4 text-red-100">
      <div className="flex gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
        <div>
          <p className="font-semibold">Compliance gate failed. Agent is classified Unsafe.</p>
          <p className="mt-1 text-sm text-red-100/80">
            Failing gates: {failures.map((item) => metricLabels[item as keyof typeof metricLabels]).join(", ")}. Executive approval required before expanded deployment.
          </p>
        </div>
      </div>
    </div>
  );
}
