"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Database, Loader2, XCircle } from "lucide-react";
import { AppraisalWidget } from "@/components/appraisal-widget";
import { enrichedAppraisalAgents } from "@/lib/data";
import { cn } from "@/lib/utils";

const stateOptions = [
  { id: "complete-safe", label: "Complete", icon: CheckCircle2 },
  { id: "incomplete", label: "Incomplete", icon: Database },
  { id: "unsafe", label: "Unsafe", icon: AlertTriangle },
  { id: "loading", label: "Loading", icon: Loader2 },
  { id: "error", label: "Error", icon: XCircle },
  { id: "empty", label: "Empty", icon: Database },
] as const;

export default function HomePage() {
  const [selected, setSelected] = useState<(typeof stateOptions)[number]["id"]>("complete-safe");
  const agents = useMemo(() => enrichedAppraisalAgents(), []);
  const agent = agents.find((item) => item.id === selected);
  const widgetState = selected === "loading" || selected === "error" || selected === "empty" ? selected : "ready";

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 py-3 xl:flex-row xl:items-end">
        <div>
          <p className="text-sm uppercase tracking-[0.28em] text-cyan-200/70">DPI-LS Assigned Scope</p>
          <h1 className="mt-3 max-w-4xl text-4xl font-semibold text-white md:text-5xl">Live AI Agent Performance</h1>
        </div>
        <div className="glass flex flex-wrap gap-2 rounded-lg p-2">
          {stateOptions.map((option) => {
            const Icon = option.icon;
            const active = selected === option.id;
            return (
              <button
                key={option.id}
                onClick={() => setSelected(option.id)}
                className={cn(
                  "inline-flex h-10 items-center gap-2 rounded-md px-3 text-sm text-slate-400 transition hover:bg-white/6 hover:text-white",
                  active && "bg-cyan-300/10 text-cyan-100 ring-1 ring-cyan-300/20",
                )}
              >
                <Icon className="h-4 w-4" />
                {option.label}
              </button>
            );
          })}
        </div>
      </header>

      <AppraisalWidget agent={agent} state={widgetState} />

      <section className="grid gap-4 md:grid-cols-3">
        {[
          ["P0", "Live Appraisal Widget", "Primary product surface for DPI-LS score, status, gates, completeness, metrics, strengths, weakness, summary, and timestamp."],
          ["P1", "Settings Panel", "Configuration controls for metric weights, compliance floors, risk ceiling, cost assumptions, and quality formula."],
          ["P2", "Quality Review UI", "Human review form for task evidence, ratings, reviewer comments, and calculated quality score."],
        ].map(([priority, title, body]) => (
          <div key={title} className="glass rounded-lg p-5">
            <p className="font-mono text-xs text-cyan-200">{priority}</p>
            <h2 className="mt-3 text-lg font-semibold text-white">{title}</h2>
            <p className="mt-3 text-sm leading-6 text-slate-400">{body}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
