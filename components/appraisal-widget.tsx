import { AlertTriangle, ArrowDown, ArrowUp, CheckCircle2, Clock, Database, Loader2, XCircle, type LucideIcon } from "lucide-react";
import { Agent } from "@/lib/data";
import { bandForScore, metricAbbreviations, metricCompleteness, metricKeys, metricLabels, MetricKey } from "@/lib/scoring";
import { SafeBadge, StatusBadge } from "@/components/status-badge";
import { ScoreRing } from "@/components/score-ring";
import { cn } from "@/lib/utils";

type AppraisalAgent = Agent & {
  score: number | null;
  unsafe: boolean;
  failures: string[];
};

type WidgetState = "ready" | "loading" | "error" | "empty";

export function AppraisalWidget({
  agent,
  state = "ready",
}: {
  agent?: AppraisalAgent;
  state?: WidgetState;
}) {
  if (state === "loading") {
    return (
      <div className="glass grid min-h-[430px] place-items-center rounded-lg p-6">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-cyan-200" />
          <p className="mt-4 font-medium text-white">Loading appraisal data</p>
          <p className="mt-2 text-sm text-slate-400">Collecting DPI-LS metrics from source controls.</p>
        </div>
      </div>
    );
  }

  if (state === "error") {
    return (
      <div className="glass grid min-h-[430px] place-items-center rounded-lg border-red-400/30 p-6">
        <div className="max-w-sm text-center">
          <XCircle className="mx-auto h-9 w-9 text-red-300" />
          <p className="mt-4 font-medium text-white">Appraisal unavailable</p>
          <p className="mt-2 text-sm text-slate-400">The widget could not retrieve validated metric evidence. No score has been generated.</p>
        </div>
      </div>
    );
  }

  if (state === "empty" || !agent) {
    return (
      <div className="glass grid min-h-[430px] place-items-center rounded-lg p-6">
        <div className="max-w-sm text-center">
          <Database className="mx-auto h-9 w-9 text-slate-400" />
          <p className="mt-4 font-medium text-white">No agent selected</p>
          <p className="mt-2 text-sm text-slate-400">Select an AI agent with DPI-LS metric evidence to generate an appraisal.</p>
        </div>
      </div>
    );
  }

  const completeness = metricCompleteness(agent.scores);
  const complete = completeness.complete && agent.score !== null;
  const metrics = metricKeys
    .map((key) => [key, agent.scores[key]] as [MetricKey, number | undefined])
    .filter((entry): entry is [MetricKey, number] => typeof entry[1] === "number");
  const top = metrics.toSorted((a, b) => b[1] - a[1])[0];
  const weak = metrics.toSorted((a, b) => a[1] - b[1])[0];
  const band = complete ? bandForScore(agent.score ?? 0, agent.unsafe) : "Needs Optimization";
  const gatePassed = complete && agent.failures.length === 0;

  return (
    <div className="glass rounded-lg p-5 md:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Live Appraisal Widget</p>
          <h2 className="mt-2 text-2xl font-semibold text-white md:text-3xl">{agent.name}</h2>
          <p className="text-sm text-slate-400">{agent.role}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusBadge band={complete ? band : "Needs Optimization"} unsafe={complete ? agent.unsafe : true} />
          <SafeBadge unsafe={complete ? agent.unsafe : true} complete={complete} />
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[220px_1fr]">
        <div className="flex flex-col items-center rounded-lg border border-white/10 bg-white/[0.03] p-5">
          {complete ? <ScoreRing score={agent.score ?? 0} /> : <div className="grid h-44 w-44 place-items-center rounded-full border border-amber-300/30 bg-amber-300/10 text-center"><div><p className="font-mono text-4xl text-amber-100">--</p><p className="mt-1 text-xs uppercase tracking-[0.18em] text-amber-200/80">Incomplete</p></div></div>}
          <p className="mt-4 text-sm text-slate-400">DPI-LS Score</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <SafeBadge unsafe={complete ? agent.unsafe : true} complete={complete} />
            <span className={cn("inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold", complete ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-200" : "border-amber-400/30 bg-amber-400/10 text-amber-200")}>
              <Database className="h-3.5 w-3.5" />
              {completeness.available}/{completeness.total} Metrics Available
            </span>
          </div>
        </div>

        <div className="space-y-4">
          {complete && agent.failures.length > 0 ? (
            <div className="rounded-lg border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-100">
              <p className="font-semibold">Compliance warning: required gate threshold failed.</p>
            </div>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-3">
            <Badge label="Compliance Gate" value={gatePassed ? "Passed" : complete ? "Failed" : "Pending"} tone={gatePassed ? "emerald" : complete ? "red" : "amber"} icon={gatePassed ? CheckCircle2 : AlertTriangle} />
            <Badge label="Data Completeness" value={`${completeness.available}/${completeness.total} Metrics Available`} tone={complete ? "emerald" : "amber"} icon={Database} />
            <Badge label="Performance Band" value={complete ? band : "Score Withheld"} tone={agent.unsafe ? "red" : complete ? "cyan" : "amber"} icon={CheckCircle2} />
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-7">
            {metricKeys.map((key) => {
              const value = agent.scores[key];
              const present = typeof value === "number";
              return (
                <div key={key} className={cn("rounded-lg border p-3", present ? "border-cyan-300/15 bg-cyan-300/[0.04]" : "border-white/10 bg-white/[0.025]")}>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-lg text-cyan-100">{metricAbbreviations[key]}</span>
                    <span className="text-[11px] text-slate-500">{metricLabels[key]}</span>
                  </div>
                  <p className={cn("mt-3 font-mono text-xl", present ? "text-white" : "text-slate-600")}>{present ? Math.round(value * 100) : "N/A"}</p>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between rounded-md bg-emerald-300/10 px-3 py-2 text-emerald-100">
            <span className="inline-flex items-center gap-2"><ArrowUp className="h-4 w-4" /> Top Strength</span>
            <span>{top ? metricLabels[top[0]] : "Not available"}</span>
          </div>
          <div className="flex items-center justify-between rounded-md bg-amber-300/10 px-3 py-2 text-amber-100">
            <span className="inline-flex items-center gap-2"><ArrowDown className="h-4 w-4" /> Top Weakness</span>
            <span>{weak ? metricLabels[weak[0]] : "Not available"}</span>
          </div>
          <p className="rounded-lg border border-white/10 bg-white/[0.03] p-4 leading-7 text-slate-300">Executive Summary: {agent.summary}</p>
          <p className="inline-flex items-center gap-2 text-xs text-slate-500"><Clock className="h-3.5 w-3.5" /> Last updated {agent.lastUpdated}</p>
        </div>
      </div>
    </div>
  );
}

function Badge({
  label,
  value,
  tone,
  icon: Icon,
}: {
  label: string;
  value: string;
  tone: "cyan" | "emerald" | "amber" | "red";
  icon: LucideIcon;
}) {
  const tones = {
    cyan: "border-cyan-300/20 bg-cyan-300/10 text-cyan-100",
    emerald: "border-emerald-300/20 bg-emerald-300/10 text-emerald-100",
    amber: "border-amber-300/20 bg-amber-300/10 text-amber-100",
    red: "border-red-300/20 bg-red-300/10 text-red-100",
  };
  return (
    <div className={cn("rounded-lg border p-3", tones[tone])}>
      <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] opacity-75"><Icon className="h-3.5 w-3.5" /> {label}</p>
      <p className="mt-2 text-sm font-semibold">{value}</p>
    </div>
  );
}
