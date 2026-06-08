import { SettingsPanel } from "@/components/settings-panel";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <header className="py-3">
        <p className="text-sm uppercase tracking-[0.26em] text-cyan-200/70">Settings</p>
        <h1 className="mt-3 text-4xl font-semibold text-white">Governance configuration</h1>
        <p className="mt-3 max-w-3xl text-slate-400">Tune metric weights, compliance floors, risk limits, cost assumptions, and quality review formula thresholds for executive appraisal policy.</p>
      </header>
      <SettingsPanel />
    </div>
  );
}
