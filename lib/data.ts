import { calculateDpiIfComplete, gateFailures, metricCompleteness, type MetricScores, type PartialMetricScores } from "@/lib/scoring";

export type Agent = {
  id: string;
  name: string;
  role: string;
  scores: PartialMetricScores;
  lastUpdated: string;
  summary: string;
};

export const appraisalAgents: Agent[] = [
  {
    id: "complete-safe",
    name: "Orion PV-7",
    role: "Pharmacovigilance Signal Triage",
    scores: {
      productivity: 0.91,
      quality: 0.88,
      execution: 0.86,
      governance: 0.94,
      risk: 0.81,
      validation: 0.9,
      cost: 0.78,
    },
    lastUpdated: "2026-06-08 09:42 IST",
    summary:
      "Orion PV-7 is ready for supervised production use. It maintains strong governance adherence, reliable execution, and validated evidence coverage for pharmacovigilance triage.",
  },
  {
    id: "incomplete",
    name: "Beacon VAL-1",
    role: "CSV Evidence Compiler",
    scores: {
      productivity: 0.76,
      quality: 0.81,
      execution: 0.72,
      governance: 0.87,
      validation: 0.58,
    },
    lastUpdated: "2026-06-08 09:18 IST",
    summary:
      "Beacon VAL-1 has partial appraisal data. DPI-LS score is withheld until risk and cost metrics are available from source systems.",
  },
  {
    id: "unsafe",
    name: "Mosaic COM-7",
    role: "Promotional Compliance Reviewer",
    scores: {
      productivity: 0.79,
      quality: 0.74,
      execution: 0.71,
      governance: 0.52,
      risk: 0.44,
      validation: 0.67,
      cost: 0.73,
    },
    lastUpdated: "2026-06-08 08:57 IST",
    summary:
      "Mosaic COM-7 is blocked from expanded deployment because governance and risk gates failed. Compliance review and remediation are required before business use.",
  },
];

export function enrichedAppraisalAgents() {
  return appraisalAgents.map((agent) => {
    const completeness = metricCompleteness(agent.scores);
    const score = calculateDpiIfComplete(agent.scores);
    const failures = completeness.complete ? gateFailures(agent.scores as MetricScores) : [];
    const unsafe = failures.length > 0;
    return { ...agent, completeness, score, failures, unsafe };
  });
}

export const qualityReviews = [
  {
    task: "Summarize SAE case narrative for expedited reporting.",
    response: "Identified suspect product, event chronology, seriousness criteria, and missing reporter follow-up fields.",
  },
  {
    task: "Assess promotional claim against approved label.",
    response: "Flagged unsubstantiated comparative efficacy language and requested MLR escalation.",
  },
  {
    task: "Extract validation evidence from CSV test packet.",
    response: "Mapped objective evidence to URS controls and highlighted missing negative-path test.",
  },
];
