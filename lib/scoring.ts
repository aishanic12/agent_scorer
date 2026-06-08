export type MetricKey =
  | "productivity"
  | "quality"
  | "execution"
  | "governance"
  | "risk"
  | "validation"
  | "cost";

export type MetricScores = Record<MetricKey, number>;
export type PartialMetricScores = Partial<Record<MetricKey, number>>;

export const metricLabels: Record<MetricKey, string> = {
  productivity: "Productivity",
  quality: "Quality",
  execution: "Execution",
  governance: "Governance",
  risk: "Risk",
  validation: "Validation",
  cost: "Cost",
};

export const defaultWeights: Record<MetricKey, number> = {
  productivity: 0.15,
  quality: 0.2,
  execution: 0.15,
  governance: 0.2,
  risk: 0.15,
  validation: 0.1,
  cost: 0.05,
};

export const defaultGates = {
  governance: 0.6,
  risk: 0.5,
  validation: 0.6,
};

export const metricAbbreviations: Record<MetricKey, string> = {
  productivity: "P",
  quality: "Q",
  execution: "E",
  governance: "G",
  risk: "R",
  validation: "V",
  cost: "C",
};

export const metricKeys = Object.keys(defaultWeights) as MetricKey[];

export function metricCompleteness(scores: PartialMetricScores) {
  const available = metricKeys.filter((key) => typeof scores[key] === "number").length;
  return {
    available,
    total: metricKeys.length,
    complete: available === metricKeys.length,
  };
}

export function calculateDpi(scores: MetricScores, weights = defaultWeights) {
  const product = (Object.keys(weights) as MetricKey[]).reduce(
    (acc, key) => acc * Math.pow(Math.max(scores[key], 0.01), weights[key]),
    1,
  );
  return Math.round(product * 100);
}

export function calculateDpiIfComplete(scores: PartialMetricScores, weights = defaultWeights) {
  if (!metricCompleteness(scores).complete) return null;
  return calculateDpi(scores as MetricScores, weights);
}

export function gateFailures(scores: MetricScores, gates = defaultGates) {
  return Object.entries(gates)
    .filter(([key, floor]) => scores[key as keyof typeof gates] < floor)
    .map(([key]) => key as keyof typeof gates);
}

export function bandForScore(score: number, unsafe = false) {
  if (unsafe || score < 50) return "Unsafe";
  if (score < 70) return "Needs Optimization";
  if (score < 90) return "Strong";
  return "Exceptional";
}

export function bandTone(band: string) {
  if (band === "Exceptional") return "text-emerald-300 border-emerald-400/30 bg-emerald-400/10";
  if (band === "Strong") return "text-cyan-200 border-cyan-400/30 bg-cyan-400/10";
  if (band === "Needs Optimization") return "text-amber-200 border-amber-400/30 bg-amber-400/10";
  return "text-red-200 border-red-400/30 bg-red-400/10";
}
