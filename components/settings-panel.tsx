"use client";

import { useState } from "react";
import { RotateCcw, Save } from "lucide-react";
import { defaultGates, defaultWeights, metricKeys, metricLabels, type MetricKey } from "@/lib/scoring";
import { Button } from "@/components/ui/button";

export function SettingsPanel() {
  const [weights, setWeights] = useState<Record<MetricKey, number>>(defaultWeights);
  const [gates, setGates] = useState(defaultGates);
  const [riskMax, setRiskMax] = useState(10);
  const [humanCostPerHour, setHumanCostPerHour] = useState(125);
  const [utilization, setUtilization] = useState(72);
  const [formula, setFormula] = useState({ accuracy: 45, consistency: 35, hallucination: 20 });
  const reset = () => {
    setWeights(defaultWeights);
    setGates(defaultGates);
    setRiskMax(10);
    setHumanCostPerHour(125);
    setUtilization(72);
    setFormula({ accuracy: 45, consistency: 35, hallucination: 20 });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <section className="glass rounded-lg p-6 lg:col-span-2">
        <h2 className="text-lg font-semibold text-white">Metric Weights</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {metricKeys.map((key) => (
            <label key={key} className="block rounded-lg border border-white/10 bg-white/[0.03] p-4 text-sm text-slate-300">
              <span className="mb-3 flex justify-between"><span>{metricLabels[key]}</span><span className="font-mono">{Math.round(weights[key] * 100)}%</span></span>
              <input type="range" min="1" max="40" value={Math.round(weights[key] * 100)} onChange={(e) => setWeights({ ...weights, [key]: Number(e.target.value) / 100 })} className="w-full accent-cyan-300" />
            </label>
          ))}
        </div>
      </section>
      <section className="space-y-6">
        <div className="glass rounded-lg p-6">
          <h2 className="text-lg font-semibold text-white">Compliance Gates</h2>
          {(["governance", "risk", "validation"] as const).map((key) => (
            <label key={key} className="mt-5 block text-sm text-slate-300">
              <span className="mb-2 flex justify-between"><span>{metricLabels[key]}</span><span className="font-mono">{Math.round(gates[key] * 100)}%</span></span>
              <input type="range" min="20" max="95" value={Math.round(gates[key] * 100)} onChange={(e) => setGates({ ...gates, [key]: Number(e.target.value) / 100 })} className="w-full accent-emerald-300" />
            </label>
          ))}
        </div>
        <div className="glass rounded-lg p-6">
          <h2 className="text-lg font-semibold text-white">Risk Configuration</h2>
          <label className="mt-5 block text-sm text-slate-300">
            <span className="mb-2 flex justify-between"><span>R_max</span><span className="font-mono">{riskMax}</span></span>
            <input type="range" min="1" max="25" value={riskMax} onChange={(e) => setRiskMax(Number(e.target.value))} className="w-full accent-red-300" />
          </label>
        </div>
        <div className="glass rounded-lg p-6">
          <h2 className="text-lg font-semibold text-white">Cost Configuration</h2>
          <label className="mt-5 block text-sm text-slate-300">
            <span className="mb-2 flex justify-between"><span>Human Cost Per Hour</span><span className="font-mono">${humanCostPerHour}</span></span>
            <input type="range" min="40" max="300" step="5" value={humanCostPerHour} onChange={(e) => setHumanCostPerHour(Number(e.target.value))} className="w-full accent-cyan-300" />
          </label>
          <label className="mt-5 block text-sm text-slate-300">
            <span className="mb-2 flex justify-between"><span>Utilization Percentage</span><span className="font-mono">{utilization}%</span></span>
            <input type="range" min="5" max="100" value={utilization} onChange={(e) => setUtilization(Number(e.target.value))} className="w-full accent-cyan-300" />
          </label>
        </div>
        <div className="glass rounded-lg p-6">
          <h2 className="text-lg font-semibold text-white">Quality Formula</h2>
          {[
            ["accuracy", "Accuracy Weight"],
            ["consistency", "Consistency Weight"],
            ["hallucination", "Hallucination Weight"],
          ].map(([key, label]) => {
            const value = formula[key as keyof typeof formula];
            return (
            <label key={key} className="mt-5 block text-sm capitalize text-slate-300">
              <span className="mb-2 flex justify-between"><span>{label}</span><span className="font-mono">{value}%</span></span>
              <input type="range" min="0" max="80" value={value} onChange={(e) => setFormula({ ...formula, [key]: Number(e.target.value) })} className="w-full accent-cyan-300" />
            </label>
          );
          })}
          <div className="mt-6 grid grid-cols-2 gap-3">
            <Button><Save className="h-4 w-4" /> Save Configuration</Button>
            <Button onClick={reset} className="border-white/10 bg-white/5"><RotateCcw className="h-4 w-4" /> Reset Defaults</Button>
          </div>
        </div>
      </section>
    </div>
  );
}
