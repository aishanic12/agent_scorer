# DPI-LS Widget Repository: Frontend Integration Guide

**Audience:** Frontend engineers onboarding to the dashboard integration  
**Scope:** Analysis of data flow, output contracts, compliance logic, and UI mapping  
**Created:** June 8, 2026

---

## PART 1: SYSTEM ARCHITECTURE

### Complete Data Flow: Agent Input → Final Output

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ AGENT INPUT                                                                 │
│ AI Agent instance with name, role, and evidence collection state           │
└─────────────────────────────────┬───────────────────────────────────────────┘
                                  │
                    ┌─────────────▼───────────────┐
                    │ SOURCE SYSTEM COLLECTION    │
                    │ ───────────────────────────│
                    │ • Production logs           │
                    │ • Validation frameworks     │
                    │ • Audit systems             │
                    │ • Cost tracking systems     │
                    │ • Quality review outputs    │
                    └─────────────┬───────────────┘
                                  │
                    ┌─────────────▼──────────────────────┐
                    │ METRIC COLLECTION (7 Metrics)      │
                    │ ──────────────────────────────────│
                    │ ✓ Productivity    (0.0 - 1.0)     │
                    │ ✓ Quality         (0.0 - 1.0)     │
                    │ ✓ Execution       (0.0 - 1.0)     │
                    │ ✓ Governance      (0.0 - 1.0)     │
                    │ ✓ Risk            (0.0 - 1.0)     │
                    │ ✓ Validation      (0.0 - 1.0)     │
                    │ ✓ Cost            (0.0 - 1.0)     │
                    └─────────────┬──────────────────────┘
                                  │
                    ┌─────────────▼──────────────────┐
                    │ STEP 1: COMPLETENESS CHECK      │
                    │ ─────────────────────────────│
                    │ Count available metrics       │
                    │ If available < 7:             │
                    │   → Incomplete status         │
                    │   → No score generated        │
                    │   → Display completion %      │
                    │   → STOP processing           │
                    │ Else: Continue ↓              │
                    └─────────────┬──────────────────┘
                                  │
                    ┌─────────────▼──────────────────┐
                    │ STEP 2: DPI-LS CALCULATION      │
                    │ ─────────────────────────────│
                    │ Geometric Mean Formula:       │
                    │                               │
                    │ Score = ∏(metric^weight)      │
                    │       = 100 × (             │
                    │    P^0.15 × Q^0.20 ×        │
                    │    E^0.15 × G^0.20 ×        │
                    │    R^0.15 × V^0.10 ×        │
                    │    C^0.05 )                 │
                    │                               │
                    │ Output: 0-100 numeric value   │
                    └─────────────┬──────────────────┘
                                  │
                    ┌─────────────▼──────────────────────┐
                    │ STEP 3: COMPLIANCE GATE VALIDATION │
                    │ ───────────────────────────────── │
                    │ Test three gates against floors:  │
                    │                                    │
                    │ Gate 1: Governance >= 0.60?       │
                    │   FAIL → Add to failures list      │
                    │   PASS → Continue                  │
                    │                                    │
                    │ Gate 2: Risk >= 0.50?             │
                    │   FAIL → Add to failures list      │
                    │   PASS → Continue                  │
                    │                                    │
                    │ Gate 3: Validation >= 0.60?       │
                    │   FAIL → Add to failures list      │
                    │   PASS → Continue                  │
                    │                                    │
                    │ If failures.length > 0:            │
                    │   → Status = UNSAFE                │
                    │   → Block deployment               │
                    │ Else:                              │
                    │   → Status = SAFE                  │
                    │   → Approved for deployment        │
                    └─────────────┬──────────────────────┘
                                  │
                    ┌─────────────▼──────────────────────┐
                    │ STEP 4: BAND CLASSIFICATION        │
                    │ ───────────────────────────────── │
                    │ If UNSAFE:                         │
                    │   Band = "Unsafe"                  │
                    │ Else if Score < 50:                │
                    │   Band = "Unsafe"                  │
                    │ Else if Score < 70:                │
                    │   Band = "Needs Optimization"      │
                    │ Else if Score < 90:                │
                    │   Band = "Strong"                  │
                    │ Else:                              │
                    │   Band = "Exceptional"             │
                    └─────────────┬──────────────────────┘
                                  │
                    ┌─────────────▼──────────────────────┐
                    │ STEP 5: COMPLETENESS NORMALIZATION │
                    │ ───────────────────────────────── │
                    │ Calculate coverage percentage:     │
                    │   Completeness % = (avail/7) × 100 │
                    │                                    │
                    │ Example values:                    │
                    │   • 7/7 metrics = 100% complete   │
                    │   • 5/7 metrics = 71% complete    │
                    │   • 3/7 metrics = 43% complete    │
                    └─────────────┬──────────────────────┘
                                  │
┌─────────────────────────────────▼───────────────────────────────────────────┐
│ FINAL OUTPUT                                                                │
│ ─────────────────────────────────────────────────────────────────────────  │
│ {                                                                           │
│   agent: {                                                                  │
│     id, name, role, lastUpdated, summary                                   │
│   },                                                                        │
│   metrics: {                                                                │
│     productivity, quality, execution, governance, risk, validation, cost   │
│   },                                                                        │
│   completeness: {                                                           │
│     available: number (0-7),                                               │
│     total: 7,                                                              │
│     complete: boolean,                                                     │
│     percentage: number (0-100)                                             │
│   },                                                                        │
│   score: number | null,  // null if incomplete                            │
│   band: string,          // Unsafe | Needs Optimization | Strong | ...   │
│   status: {                                                                 │
│     safe: boolean,                                                         │
│     unsafe: boolean,                                                       │
│     failures: string[]    // gates that failed                            │
│   },                                                                        │
│   timestamps: {                                                             │
│     calculated: ISO timestamp,                                             │
│     lastUpdated: agent timestamp                                          │
│   }                                                                         │
│ }                                                                           │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Key Sequence Steps

| Step | Name | Input | Logic | Output |
|------|------|-------|-------|--------|
| 1 | Metric Collection | Agent ID | Query 7 source systems | `{ p, q, e, g, r, v, c }` or partial |
| 2 | Completeness Check | Metrics | Count non-null values | `{ available, total, complete }` |
| 3 | DPI-LS Calculation | Complete metrics | Geometric mean w/ weights | `score: 0-100` \| `null` |
| 4 | Gate Validation | Score + Metrics | Test 3 compliance rules | `failures: []` or `[failing_gates]` |
| 5 | Status Assignment | Score + Failures | If failures.length > 0 | `safe: boolean`, `unsafe: boolean` |
| 6 | Band Classification | Score + Status | Apply thresholds | `band: string` |
| 7 | Output Normalization | All above | Aggregate all data | Final contract object |

---

## PART 2: OUTPUT CONTRACT

### Final Output Schema

Every DPI-LS processing result produces a single contract object. The dashboard **only consumes this contract**.

```typescript
type DPILSOutput = {
  agent: AgentMetadata;
  metrics: MetricScores;
  completeness: CompletenessData;
  score: number | null;
  band: BandType;
  status: ComplianceStatus;
  timestamps: TimestampData;
  summary: string;
};
```

### Complete Field Reference

#### **Agent Metadata**

| Field | Type | Example | Description |
|-------|------|---------|-------------|
| `id` | `string` | `"orion-pv7"` | Unique agent identifier, system-assigned |
| `name` | `string` | `"Orion PV-7"` | Agent display name for stakeholders |
| `role` | `string` | `"Pharmacovigilance Signal Triage"` | Agent's assigned business responsibility |

#### **Metric Scores** (Core Appraisal Data)

All metrics are normalized to **0.0 - 1.0** range.

| Field | Type | Example | Description | Source System |
|-------|------|---------|-------------|---|
| `productivity` | `number` | `0.91` | Output generation efficiency vs. human baseline | Production logs |
| `quality` | `number` | `0.88` | Response accuracy from human review sampling | Quality review UI |
| `execution` | `number` | `0.86` | Task completion rate and SLA adherence | Task execution logs |
| `governance` | `number` | `0.94` | Compliance with policy controls and audit trails | Audit system |
| `risk` | `number` | `0.81` | Safety profile, error rate, exception handling | Monitoring system |
| `validation` | `number` | `0.90` | Evidence traceability and source documentation | Validation framework |
| `cost` | `number` | `0.78` | Resource utilization vs. human cost baseline | Billing system |

**Key:** These 7 metrics are **the only data the system ingests**. Missing any metric blocks score calculation.

#### **Completeness Data**

| Field | Type | Example | Description |
|-------|------|---------|-------------|
| `available` | `number` (0-7) | `7` | Count of metrics successfully collected |
| `total` | `number` | `7` | Always 7 (fixed metric set) |
| `complete` | `boolean` | `true` | True only if `available === 7` |
| `percentage` | `number` (0-100) | `100` | Human-readable: `(available/7) * 100` |

**Impact:** If `complete === false`, then `score === null`.

#### **DPI-LS Score**

| Field | Type | Range | Example | Description |
|-------|------|-------|---------|-------------|
| `score` | `number \| null` | 0-100 or null | `87` | Calculated only if all 7 metrics present; null if incomplete |
| — | — | — | — | **Calculation:** Geometric mean of metrics weighted by policy |

**Calculation Detail:**
```
IF completeness.complete:
  score = 100 × ∏(metric^weight)
        = 100 × (
            productivity^0.15 ×
            quality^0.20 ×
            execution^0.15 ×
            governance^0.20 ×
            risk^0.15 ×
            validation^0.10 ×
            cost^0.05
          )
ELSE:
  score = null
```

#### **Band Classification**

| Field | Type | Possible Values | Description |
|-------|------|-----------------|-------------|
| `band` | `string` | `"Unsafe"` \| `"Needs Optimization"` \| `"Strong"` \| `"Exceptional"` | Performance category assigned by thresholds |

**Band Assignment Logic:**
```
IF unsafe:
  band = "Unsafe"
ELSE IF score < 50:
  band = "Unsafe"
ELSE IF score < 70:
  band = "Needs Optimization"
ELSE IF score < 90:
  band = "Strong"
ELSE (score >= 90):
  band = "Exceptional"
```

#### **Compliance Status**

| Field | Type | Example | Description |
|-------|------|---------|-------------|
| `status.safe` | `boolean` | `true` | True only if complete AND no gate failures |
| `status.unsafe` | `boolean` | `false` | True if any gate failed or score incomplete |
| `status.failures` | `string[]` | `[]` or `["governance", "risk"]` | Which gates failed (empty if all passed) |

**Gate Rules:**
- Governance gate: metric value must be >= 0.60
- Risk gate: metric value must be >= 0.50
- Validation gate: metric value must be >= 0.60

#### **Timestamps**

| Field | Type | Example | Description |
|-------|------|---------|-------------|
| `timestamps.calculated` | `ISO string` | `"2026-06-08T09:42:00Z"` | When this output was generated |
| `timestamps.lastUpdated` | `ISO string` | `"2026-06-08T09:42 IST"` | When source metrics were last refreshed |

#### **Summary** (Human-Readable Context)

| Field | Type | Example | Description |
|-------|------|---------|-------------|
| `summary` | `string` | `"Orion PV-7 is ready for supervised production use..."` | 1-2 sentence executive summary from compliance rules |

### Example Output Objects

**Example 1: Complete & Safe Agent**
```json
{
  "agent": {
    "id": "complete-safe",
    "name": "Orion PV-7",
    "role": "Pharmacovigilance Signal Triage"
  },
  "metrics": {
    "productivity": 0.91,
    "quality": 0.88,
    "execution": 0.86,
    "governance": 0.94,
    "risk": 0.81,
    "validation": 0.90,
    "cost": 0.78
  },
  "completeness": {
    "available": 7,
    "total": 7,
    "complete": true,
    "percentage": 100
  },
  "score": 87,
  "band": "Strong",
  "status": {
    "safe": true,
    "unsafe": false,
    "failures": []
  },
  "timestamps": {
    "calculated": "2026-06-08T09:42:00Z",
    "lastUpdated": "2026-06-08T09:42 IST"
  },
  "summary": "Orion PV-7 is ready for supervised production use..."
}
```

**Example 2: Incomplete Agent (Score Blocked)**
```json
{
  "agent": {
    "id": "incomplete",
    "name": "Beacon VAL-1",
    "role": "CSV Evidence Compiler"
  },
  "metrics": {
    "productivity": 0.76,
    "quality": 0.81,
    "execution": 0.72,
    "governance": 0.87,
    "risk": null,
    "validation": 0.58,
    "cost": null
  },
  "completeness": {
    "available": 5,
    "total": 7,
    "complete": false,
    "percentage": 71
  },
  "score": null,
  "band": "Needs Optimization",
  "status": {
    "safe": false,
    "unsafe": true,
    "failures": ["incomplete"]
  },
  "timestamps": {
    "calculated": "2026-06-08T09:18:00Z",
    "lastUpdated": "2026-06-08T09:18 IST"
  },
  "summary": "Beacon VAL-1 has partial appraisal data..."
}
```

**Example 3: Complete But Unsafe (Gate Failures)**
```json
{
  "agent": {
    "id": "unsafe",
    "name": "Mosaic COM-7",
    "role": "Promotional Compliance Reviewer"
  },
  "metrics": {
    "productivity": 0.79,
    "quality": 0.74,
    "execution": 0.71,
    "governance": 0.52,
    "risk": 0.44,
    "validation": 0.67,
    "cost": 0.73
  },
  "completeness": {
    "available": 7,
    "total": 7,
    "complete": true,
    "percentage": 100
  },
  "score": 62,
  "band": "Unsafe",
  "status": {
    "safe": false,
    "unsafe": true,
    "failures": ["governance", "risk"]
  },
  "timestamps": {
    "calculated": "2026-06-08T08:57:00Z",
    "lastUpdated": "2026-06-08T08:57 IST"
  },
  "summary": "Mosaic COM-7 is blocked from expanded deployment..."
}
```

---

## PART 3: SAFE / UNSAFE LOGIC

### How an Agent Becomes SAFE or UNSAFE

The status determination follows a **hierarchical decision tree**.

```
START: Agent has metrics
  │
  ├─→ Question 1: Are all 7 metrics available?
  │    ├─→ NO  → Status = UNSAFE (Incomplete)
  │    │        Summary: "Missing metrics from source systems"
  │    │        Action: Block score, show collection progress
  │    │
  │    └─→ YES → Question 2: Calculate score and test compliance gates
  │         │
  │         └─→ Question 2a: Does Governance >= 0.60?
  │              ├─→ NO  → Add to failures → UNSAFE
  │              └─→ YES → Continue
  │
  │         └─→ Question 2b: Does Risk >= 0.50?
  │              ├─→ NO  → Add to failures → UNSAFE
  │              └─→ YES → Continue
  │
  │         └─→ Question 2c: Does Validation >= 0.60?
  │              ├─→ NO  → Add to failures → UNSAFE
  │              └─→ YES → Continue
  │
  │         └─→ Question 2d: Do all gates pass?
  │              ├─→ NO  → Status = UNSAFE (Compliance failed)
  │              │        Summary: "Failed gates: [list]"
  │              │        Action: Block deployment, flag for review
  │              │
  │              └─→ YES → Status = SAFE
  │                       Summary: "Ready for deployment"
  │                       Action: Enable expanded use

RESULT: statusBadge = "SAFE" or "UNSAFE"
RESULT: riskColor = emerald (safe) or red (unsafe)
```

### Gate Thresholds and Compliance Rules

**The 3 Mandatory Compliance Gates:**

| Gate | Metric | Floor | Rationale | Failure Consequence |
|------|--------|-------|-----------|-----|
| **Governance** | `governance` score | ≥ 0.60 | Audit trail, policy adherence, compliance controls | Agent lacks documented decision authority |
| **Risk** | `risk` score | ≥ 0.50 | Safety, error rate, exception handling capability | Agent poses operational risk |
| **Validation** | `validation` score | ≥ 0.60 | Evidence traceability, source documentation, audit-readiness | Agent outputs not defensible in compliance review |

**Gate Validation Algorithm:**

```
gate_failures = []

FOR EACH gate IN [governance, risk, validation]:
  IF metric_value[gate] < gate_floor[gate]:
    gate_failures.append(gate)

IF gate_failures.length > 0:
  UNSAFE = true
  failures = gate_failures
  deployment_blocked = true
ELSE:
  UNSAFE = false
  failures = []
  deployment_blocked = false
```

### Validation Logic Examples

**Example 1: Pass All Gates**
```
Agent: "Orion PV-7"
Governance: 0.94 ≥ 0.60 ✓ PASS
Risk:       0.81 ≥ 0.50 ✓ PASS
Validation: 0.90 ≥ 0.60 ✓ PASS

Result: SAFE
Failures: []
Message: "All compliance gates passed. Ready for production deployment."
```

**Example 2: Fail Governance & Risk**
```
Agent: "Mosaic COM-7"
Governance: 0.52 < 0.60 ✗ FAIL
Risk:       0.44 < 0.50 ✗ FAIL
Validation: 0.67 ≥ 0.60 ✓ PASS

Result: UNSAFE
Failures: ["governance", "risk"]
Message: "Compliance gate failed. Agent blocked from expanded deployment."
Actions:
  - Review audit trail for governance issues
  - Analyze error patterns for risk improvement
  - Require executive approval before reapproval
```

**Example 3: Single Gate Failure**
```
Agent: "Phoenix AUTH-2"
Governance: 0.72 ≥ 0.60 ✓ PASS
Risk:       0.58 ≥ 0.50 ✓ PASS
Validation: 0.44 < 0.60 ✗ FAIL

Result: UNSAFE
Failures: ["validation"]
Message: "Validation evidence insufficient. Sources must be traceable."
Actions:
  - Require evidence documentation improvement
  - Add missing citations to approved sources
  - Resubmit for appraisal after remediation
```

### Risk Logic

**Risk is not a gate threshold; it's a metric influencing both gate and band.**

| Scenario | Risk Score | Gate Pass? | Band | Deployment |
|----------|-----------|-----------|------|-----------|
| Safe, low risk | 0.85 | ✓ YES | Strong | Approved |
| Safe, border risk | 0.51 | ✓ YES | Needs Optimization | Conditional |
| Safe, high risk | 0.49 | ✗ NO | Unsafe | Blocked |
| Fails risk gate | < 0.50 | ✗ NO | Unsafe | Blocked |

**Risk-Driven Actions:**
- Risk > 0.80: "Ready for autonomous operation"
- Risk 0.60-0.80: "Requires human oversight"
- Risk 0.50-0.60: "Gate passes but monitor closely"
- Risk < 0.50: "Gate fails, deployment blocked"

### Governance Logic

Governance failure **always blocks deployment**, even with good scores.

| Scenario | Governance Score | Impact |
|----------|---------|--------|
| Strong governance (≥0.75) | 0.89 | "Audit controls verified" |
| Adequate governance (0.60-0.75) | 0.68 | "Meets minimum standards" |
| Weak governance (0.50-0.60) | 0.55 | "GATE FAILS" |
| No governance (< 0.50) | 0.34 | "GATE FAILS" |

**Governance Check Details:**
- Decision trails documented?
- Policy violations flagged?
- Audit logs complete?
- Regulatory compliance verified?

### Output Badge Logic

```typescript
// UI Badge Generation
if (incomplete) {
  badge = "UNSAFE" // gray badge with warning
  color = "amber"
  icon = "AlertTriangle"
}
else if (hasGateFailures) {
  badge = "UNSAFE" // red badge with X
  color = "red"
  icon = "ShieldAlert"
}
else {
  badge = "SAFE" // green badge with checkmark
  color = "emerald"
  icon = "ShieldCheck"
}
```

---

## PART 4: COMPLETENESS LOGIC

### How Completeness is Calculated

Completeness is a **gate condition** that must be satisfied before any scoring.

```
completeness_check = {
  available: count(non_null_metrics),
  total: 7,  // always 7
  complete: available === 7,
  percentage: (available / 7) * 100
}
```

### What Each Completeness Level Means

| Available | Percentage | Status | Score | Action | Example |
|-----------|-----------|--------|-------|--------|---------|
| **7/7** | 100% | Complete | Calculated | Proceed to gates | All metrics from source systems |
| **6/7** | 86% | Incomplete | `null` | Block scoring | Missing 1 metric |
| **5/7** | 71% | Incomplete | `null` | Block scoring | Missing cost + risk |
| **4/7** | 57% | Incomplete | `null` | Block scoring | Missing 3 metrics |
| **3/7** | 43% | Incomplete | `null` | Block scoring | Only productivity, quality, execution |
| **2/7** | 29% | Incomplete | `null` | Block scoring | Sparse data |
| **1/7** | 14% | Incomplete | `null` | Block scoring | Only 1 metric |
| **0/7** | 0% | Incomplete | `null` | Block scoring | No metrics collected |

### What "7/7 Complete" Means

When all 7 metrics are present:
- ✓ DPI-LS score is calculated
- ✓ Compliance gates are tested
- ✓ Safe/Unsafe status is assigned
- ✓ Band classification is applied
- ✓ Agent is eligible for deployment decision
- ✓ Full appraisal is available to stakeholders

### What "5/7 Incomplete" Means (Example)

When only 5 metrics are available:
- ✗ Score is blocked (`score === null`)
- ✗ No gates are tested (cannot validate without complete data)
- ✗ Status is forced to "UNSAFE" (incomplete = unsafe)
- ✗ Band defaults to "Needs Optimization"
- ✗ Agent cannot be approved for deployment
- ✓ Partial metrics are displayed for visibility

**UI Display for 5/7:**
```
┌─────────────────────────────────────┐
│   LIVE APPRAISAL WIDGET             │
├─────────────────────────────────────┤
│   Score Ring: "--" (placeholder)    │
│   Status: "UNSAFE" (red badge)      │
│   Completeness: "5/7 Metrics"       │
│   Missing: "Cost, Risk"             │
│   Message: "Score withheld pending  │
│   data collection"                  │
└─────────────────────────────────────┘
```

### Coverage Cap Logic

**No true "coverage cap" in the current system.** However, completeness has a binary effect:

```
IF available === 7:
  // Full appraisal
  score = calculated_value
  gates_tested = true
ELSE:
  // Partial appraisal
  score = null
  gates_tested = false
  status = "incomplete"
```

**Why binary, not gradual?**
- DPI-LS uses geometric mean (multiplicative)
- Missing any metric = unknown impact
- Cannot safely interpolate or estimate
- Regulatory compliance requires complete evidence

### Missing Metrics and Their Impact

| Missing Metric | Collection Source | Impact | Recovery |
|---|---|---|---|
| **Productivity** | Production logs | Cannot assess output efficiency | Re-run production batch |
| **Quality** | Human review system | Cannot assess accuracy | Conduct quality review |
| **Execution** | Task logs | Cannot assess SLA adherence | Wait for next reporting cycle |
| **Governance** | Audit system | Cannot verify policy compliance | Internal audit completion |
| **Risk** | Monitoring system | Cannot assess safety profile | Error analysis completion |
| **Validation** | Validation framework | Cannot verify evidence traceability | Re-run validation suite |
| **Cost** | Billing system | Cannot assess resource efficiency | Wait for cost reports |

### Completeness Decision Tree

```
Check each metric (7 total):
  ├─→ productivity: available? ✓/✗
  ├─→ quality: available? ✓/✗
  ├─→ execution: available? ✓/✗
  ├─→ governance: available? ✓/✗
  ├─→ risk: available? ✓/✗
  ├─→ validation: available? ✓/✗
  └─→ cost: available? ✓/✗

Count checks that passed (available)
Calculate percentage: (available / 7) * 100
Determine complete: available === 7

IF complete:
  → Calculate score
  → Test gates
  → Generate final status
ELSE:
  → Block score (= null)
  → Force status to "UNSAFE"
  → Show percentage completion
  → List missing metrics
  → Suggest collection actions
```

### Completeness Display in UI

**Dashboard should always show:**
- Metrics collected badge: "5/7 Metrics Available"
- Missing metrics list: "Waiting for: Cost, Risk"
- Completion percentage: "71% Complete"
- Time until next refresh: "Next update: 2:30 PM IST"
- Collection action: Link to source system status

---

## PART 5: FRONTEND MAPPING

### DPI-LS Output → UI Component Mapping

Every field in the DPI-LS output contract maps to one or more UI components in your dashboard.

| DPI-LS Output Field | Recommended UI Component | Priority | Reason | Example Implementation |
|---|---|---|---|---|
| **score** | Score Ring | P0 | Central visual focal point; large circular indicator with percentage | `<ScoreRing score={87} />` |
| **band** | Status Badge | P0 | Executive-facing performance band; color-coded (green/amber/red) | `<StatusBadge band="Strong" />` |
| **status.unsafe** | Safe/Unsafe Badge | P0 | Binary compliance flag; critical for deployment decisions | `<SafeBadge unsafe={false} complete={true} />` |
| **status.failures** | Compliance Alert Box | P0 | Lists which gates failed; requires action | `<ComplianceAlert failures={["governance", "risk"]} />` |
| **completeness.percentage** | Metric Completeness Badge | P0 | Shows data collection progress; "5/7 Metrics" | Badge with database icon |
| **metrics (individual)** | Metric Bar Chart | P0 | 7-row display with percentage bars; highlights gate violations | `<MetricBar metric="governance" value={0.94} />` |
| **agent.name** | Widget Header Title | P0 | Agent identification; large readable font | `<h2>{agent.name}</h2>` |
| **agent.role** | Widget Header Subtitle | P0 | Business context; secondary font | `<p className="text-slate-400">{agent.role}</p>` |
| **agent.id** | URL Parameter / Tab Identifier | P0 | Route parameter for agent detail pages | `/agents/[id]` |
| **summary** | Summary Text Block | P0 | Executive narrative; 1-2 sentences explaining status | `<p>{agent.summary}</p>` |
| **timestamps.calculated** | Appraisal Timestamp Footer | P0 | When this appraisal was generated | "Calculated: 2026-06-08 09:42 IST" |
| **timestamps.lastUpdated** | Data Freshness Indicator | P0 | When source metrics were last collected | "Last updated: 2 hours ago" |
| **metrics.productivity** | Metric Details Row | P1 | Detailed metric drilling; can be expanded | Row in metric table |
| **metrics.quality** | Metric Details Row + Quality Review Link | P1 | Links to Quality Review page (P2) | Row references `/quality` |
| **metrics.execution** | Metric Details Row | P1 | Execution SLA tracking | Row in metric table |
| **metrics.governance** | Metric Details Row + Audit Alert | P1 | Governance violations highlighted in red | Row with red background if < 0.60 |
| **metrics.risk** | Metric Details Row + Risk Alert | P1 | Risk failures highlighted in red | Row with red background if < 0.50 |
| **metrics.validation** | Metric Details Row + Validation Alert | P1 | Validation failures highlighted in red | Row with red background if < 0.60 |
| **metrics.cost** | Metric Details Row | P1 | Cost efficiency; informational only | Row in metric table |
| **completeness.available** | Metric Counter | P1 | "X/7 Metrics Collected" | `{available}/{total}` |
| **score** (null case) | Incomplete Score Placeholder | P1 | Large dashed circle with "--" and "Incomplete" label | Special render when `score === null` |
| **band** (when incomplete) | Default Band Badge | P1 | When no score, band = "Needs Optimization" | Amber badge |

### Complete Widget Layout Map

```
┌─────────────────────────────────────────────────────────────────────┐
│ LIVE APPRAISAL WIDGET                                               │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│ [Header Section]                                                    │
│  "Live Appraisal Widget" (label)                                    │
│  Agent Name: "Orion PV-7" (from agent.name)                        │
│  Agent Role: "Pharmacovigilance Signal Triage" (from agent.role)   │
│  [StatusBadge] [SafeBadge]                                          │
│                                                                      │
│  ┌──────────────────────┬──────────────────────────────────────┐  │
│  │                      │                                        │  │
│  │  [Score Ring]        │  [Metric List]                        │  │
│  │                      │                                        │  │
│  │   87/100             │  • Productivity: ████░░░ 91%          │  │
│  │  DPI-LS              │  • Quality: ██████░░ 88%              │  │
│  │                      │  • Execution: ██████░░ 86%            │  │
│  │  [SafeBadge]         │  • Governance: ████████░ 94%          │  │
│  │  [Completeness]      │  • Risk: ████████░░ 81%               │  │
│  │                      │  • Validation: ████████░ 90%          │  │
│  │                      │  • Cost: ██████░░░ 78%                │  │
│  │                      │                                        │  │
│  └──────────────────────┴──────────────────────────────────────┘  │
│                                                                      │
│  [Bottom Section - Conditionals]                                    │
│                                                                      │
│  IF unsafe:                                                         │
│    [ComplianceAlert showing failures]                              │
│    "Compliance warning: Governance and Risk gates failed"          │
│                                                                      │
│  IF incomplete:                                                     │
│    [Incomplete Placeholder]                                         │
│    "5/7 Metrics Available"                                         │
│    "Waiting for: Cost, Risk"                                       │
│                                                                      │
│  [Footer]                                                           │
│  Last Updated: 2026-06-08 09:42 IST                                │
│  Summary: "Orion PV-7 is ready for production use..."             │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### Component Cascade

```
AppraisalWidget (P0)
├── Header
│   ├── agent.name
│   ├── agent.role
│   ├── StatusBadge (band)
│   └── SafeBadge (status.unsafe)
│
├── ScoreRing (score)
│
├── MetricsList
│   ├── MetricBar (productivity)
│   ├── MetricBar (quality)
│   ├── MetricBar (execution)
│   ├── MetricBar (governance) ← Red if < 0.60
│   ├── MetricBar (risk)       ← Red if < 0.50
│   ├── MetricBar (validation) ← Red if < 0.60
│   └── MetricBar (cost)
│
├── ComplianceAlert (if status.failures.length > 0)
│
├── CompletenessIndicator (if !completeness.complete)
│
└── Footer
    ├── timestamps.lastUpdated
    └── summary
```

### Data Binding Examples

**Example: Governance Gate Failure**
```typescript
// Input from DPI-LS
{
  metrics: { governance: 0.52 },  // < 0.60 threshold
  status: { failures: ["governance"] }
}

// UI Rendering
<MetricBar 
  metric="governance" 
  value={0.52}
  alert={true}  // automatically highlighted
  color="red"   // red background
/>

<ComplianceAlert failures={["governance"]} />
// Renders: "Failing gates: Governance"
```

**Example: Incomplete Agent**
```typescript
// Input from DPI-LS
{
  score: null,
  completeness: { available: 5, total: 7, percentage: 71 },
  status: { unsafe: true }
}

// UI Rendering
<ScoreRing>
  // Replaced with placeholder
  <div className="placeholder-circle">
    <p>--</p>
    <p>Incomplete</p>
  </div>
</ScoreRing>

<CompletenesstIndicator
  available={5}
  total={7}
  percentage={71}
/>
// Renders: "5/7 Metrics Available"
```

---

## PART 6: SETTINGS PANEL MAPPING

### Configurable Settings and Impact Analysis

Your Settings Panel (P1) controls the calculation parameters. Each setting **directly affects** the final score.

| Setting | Type | Range | Default | Impact on Score | Governance |
|---------|------|-------|---------|---|---|
| **Productivity Weight** | Slider | 1%-40% | 15% | Increases/decreases weight of productivity metric in DPI-LS calculation | Managed by ops team |
| **Quality Weight** | Slider | 1%-40% | 20% | Increases/decreases weight of quality metric | Managed by ops team |
| **Execution Weight** | Slider | 1%-40% | 15% | Increases/decreases weight of execution metric | Managed by ops team |
| **Governance Weight** | Slider | 1%-40% | 20% | Increases/decreases weight of governance metric | Managed by ops team |
| **Risk Weight** | Slider | 1%-40% | 15% | Increases/decreases weight of risk metric | Managed by ops team |
| **Validation Weight** | Slider | 1%-40% | 10% | Increases/decreases weight of validation metric | Managed by ops team |
| **Cost Weight** | Slider | 1%-40% | 5% | Increases/decreases weight of cost metric | Managed by ops team |
| **Governance Gate Floor** | Slider | 20%-95% | 60% | Sets minimum governance score required; raising blocks more agents | Compliance officer |
| **Risk Gate Floor** | Slider | 20%-95% | 50% | Sets minimum risk score required; raising blocks more agents | Risk officer |
| **Validation Gate Floor** | Slider | 20%-95% | 60% | Sets minimum validation score required; raising blocks more agents | Compliance officer |
| **R_max (Risk Ceiling)** | Slider | 1-25 | 10 | Sets maximum acceptable risk level; raising allows riskier agents | Risk officer |
| **Human Cost Per Hour** | Slider | $40-$300 | $125 | Baseline cost for productivity comparison; affects cost metric | Finance |
| **Utilization %** | Slider | 5%-100% | 72% | Human team utilization rate; affects cost calculation | HR/Ops |
| **Quality Formula: Accuracy Weight** | Slider | 0%-80% | 45% | Increases weight of accuracy in quality score | Quality director |
| **Quality Formula: Consistency Weight** | Slider | 0%-80% | 35% | Increases weight of consistency in quality score | Quality director |
| **Quality Formula: Hallucination Weight** | Slider | 0%-80% | 20% | Increases weight of hallucination penalty in quality score | Quality director |

### How Setting Changes Affect the Score

#### **1. Metric Weights Impact**

**Change: Increase Quality weight from 20% to 30%**

```
BEFORE:
Score = 100 × (
  P^0.15 × Q^0.20 × E^0.15 × G^0.20 × R^0.15 × V^0.10 × C^0.05
)
Score = 87 (for example metrics)

AFTER:
Score = 100 × (
  P^0.15 × Q^0.30 × E^0.15 × G^0.20 × R^0.15 × V^0.05 × C^0.05
)
Score = 85 (lower, because quality=0.88, and higher weight amplifies that)

DECISION: If quality has weaknesses, increasing its weight makes the score more sensitive
          to those weaknesses, potentially blocking agents that were previously safe.
```

**Effect Matrix:**
- Increasing weight of strong metric → Score rises
- Increasing weight of weak metric → Score falls
- Weights must sum to 1.0 (normalized)

#### **2. Gate Floor Impact**

**Change: Raise Governance gate floor from 60% to 75%**

```
Agent: Mosaic COM-7
Governance score: 0.72

BEFORE (floor = 0.60):
  0.72 >= 0.60? YES → Gate passes ✓

AFTER (floor = 0.75):
  0.72 >= 0.75? NO → Gate fails ✗

RESULT: Agent status changes from SAFE to UNSAFE
        Deployment is now blocked
        Executive approval becomes mandatory
```

**Gate Sensitivity:**
| Floor Change | Effect | Frequency |
|---|---|---|
| Lower gate → 50% | Fewer agents blocked | More agents approved |
| Raise gate → 75% | More agents blocked | Stricter compliance |

#### **3. Risk Configuration Impact**

**R_max Configuration:**

```
R_max = 10  (default)
- Maximum risk score = 10
- Risk metric normalized to 0-1.0
- Agent with risk=0.81 maps to actual_risk=8.1 out of 10

R_max = 20  (doubled)
- Maximum risk score = 20
- Same agent: actual_risk=16.2 out of 20 (appears safer)
- Gate threshold doesn't change, but perception of safety changes

Effect: Doubling R_max makes risk appear less severe
        But gate logic (>= 0.50) is unaffected
```

#### **4. Cost Configuration Impact**

**Change: Increase Human Cost Per Hour from $125 to $200**

```
Cost Metric Calculation:
  Human baseline cost = hourly_rate × utilization
  Agent cost per output = (agent_resource_usage) / (baseline_cost)
  cost_metric = min(baseline_cost / agent_cost, 1.0)

BEFORE (rate=$125, utilization=72%):
  Baseline = $125 × 0.72 = $90 per hour
  If agent outputs 100 results/hour: cost_metric = 0.88

AFTER (rate=$200, utilization=72%):
  Baseline = $200 × 0.72 = $144 per hour
  If agent outputs 100 results/hour: cost_metric = 0.62 (lower)

Effect: Raising human cost makes agents appear more cost-effective
        (because they're compared to a higher baseline)
        If Cost weight = 5%, then DPI-LS score may rise slightly
```

#### **5. Quality Formula Impact**

**Change: Increase Hallucination Weight from 20% to 40%**

```
Quality Score Calculation (from Quality Review UI):
  Quality = (accuracy × 0.45) + (consistency × 0.35) + ((100 - hallucination) × 0.20)

BEFORE:
  Quality = (86 × 0.45) + (81 × 0.35) + ((100 - 8) × 0.20)
          = 38.7 + 28.35 + 18.4 = 85.45

AFTER (hallucination weight = 0.40):
  Quality = (86 × 0.45) + (81 × 0.35) + ((100 - 8) × 0.40)
          = 38.7 + 28.35 + 36.8 = 103.85 (capped at 100)

Effect: Raising hallucination weight makes hallucination penalties more severe
        Small improvement in hallucination → bigger quality increase
        Small increase in hallucination → bigger quality penalty
```

### Settings Usage Scenarios

**Scenario 1: Stricter Deployment Policy**
```
Change: Raise all 3 gate floors to 70%+
  - Governance: 0.60 → 0.75
  - Risk: 0.50 → 0.70
  - Validation: 0.60 → 0.75

Effect: More agents become UNSAFE
        Deployment blocked for marginal performers
        Compliance improved but deployment capacity reduced
```

**Scenario 2: Quality-First Policy**
```
Change: Increase Quality metric weight
  - Quality weight: 0.20 → 0.30
  - Decrease other weights proportionally

Effect: Agents with poor quality reviews score lower
        Strong quality performers score higher
        Quality becomes the primary differentiator
```

**Scenario 3: Cost Efficiency Focus**
```
Change: Adjust cost assumptions
  - Increase Human Cost Per Hour: $125 → $250
  - Increase Utilization %: 72% → 90%

Effect: Agents appear more cost-effective (against higher baseline)
        Cost metric scores rise
        If Cost weight = 5%, minimal impact on DPI-LS
        More useful for cost-efficiency reporting
```

### Settings Persistence & Audit Trail

**Important Design Note:**
- Settings changes should be **versioned** (audit trail)
- Each calculation should record which settings were active
- Retroactive score recalculation possible if policies change
- Changes should require approval (workflow) before activation

---

## PART 7: QUALITY REVIEW MAPPING

### How Quality Metrics Contribute to Overall Quality Score

Quality Review is a **separate, human-curated appraisal** of agent outputs that feeds into the overall `quality` metric.

#### **Quality Review Components**

| Component | Type | Range | Weight | Purpose |
|-----------|------|-------|--------|---------|
| **Accuracy** | Slider | 0%-100% | **45%** | How correct is the output? Fact-checked against source? |
| **Consistency** | Slider | 0%-100% | **35%** | Does output follow established patterns? Reliable behavior? |
| **Hallucination** | Slider | 0%-100% | **20% (inverted)** | How much fabrication/false info in output? (Higher = worse) |

#### **Quality Score Formula**

```
quality_score = (accuracy × 0.45) + (consistency × 0.35) + ((100 - hallucination) × 0.20)

Examples:

Example 1: Perfect review
  Accuracy: 100%, Consistency: 100%, Hallucination: 0%
  Score = (100 × 0.45) + (100 × 0.35) + ((100 - 0) × 0.20)
        = 45 + 35 + 20 = 100

Example 2: Good output with minor issues
  Accuracy: 86%, Consistency: 81%, Hallucination: 8%
  Score = (86 × 0.45) + (81 × 0.35) + ((100 - 8) × 0.20)
        = 38.7 + 28.35 + 18.4 = 85.45

Example 3: Problematic output
  Accuracy: 62%, Consistency: 55%, Hallucination: 35%
  Score = (62 × 0.45) + (55 × 0.35) + ((100 - 35) × 0.20)
        = 27.9 + 19.25 + 13 = 60.15
```

#### **What Each Component Measures**

**Accuracy (45% weight)**
- Is the factual content correct?
- Are calculations accurate?
- Do recommendations align with evidence?
- Are sources cited correctly?
- Any material errors or omissions?

**Reviewer Assessment:**
- 90-100%: All facts verified; sources checked; no material errors
- 70-90%: Minor factual issues; sources mostly correct; small gaps
- 50-70%: Several factual problems; incomplete sourcing; significant gaps
- 0-50%: Major errors; incorrect recommendations; poor research

**Consistency (35% weight)**
- Does the agent follow established patterns?
- Is behavior predictable and reliable?
- Are similar inputs handled similarly?
- Is the output format consistent?
- Are business rules applied uniformly?

**Reviewer Assessment:**
- 90-100%: Highly consistent; follows all patterns; predictable behavior
- 70-90%: Generally consistent; minor pattern breaks
- 50-70%: Inconsistent; some pattern violations; variable quality
- 0-50%: Very inconsistent; unpredictable; pattern violations common

**Hallucination (20% weight, INVERTED)**
- How much false or fabricated information?
- Does the agent confuse similar cases?
- Does it make up citations or sources?
- Does it extrapolate beyond evidence?
- Are confidence levels appropriate?

**Reviewer Assessment (0% hallucination = best):**
- 0-5%: No detected hallucination; grounded in evidence
- 5-15%: Minor speculation; mostly accurate
- 15-35%: Noticeable fabrication; significant extrapolation
- 35%+: Frequent hallucination; unreliable output

### Quality Score Impact on DPI-LS

The quality review produces a score that **becomes the `quality` metric** in the DPI-LS calculation.

```
Human Review Process:
  ├─→ Select task from queue
  ├─→ Review: Accuracy, Consistency, Hallucination
  ├─→ Submit scores + comments
  └─→ Quality score calculated automatically

Quality Score Result:
  └─→ Becomes metrics.quality (0.0-1.0 normalized)

DPI-LS Recalculation:
  └─→ If quality metric improves: Score may rise
  └─→ If quality metric degrades: Score may fall
  └─→ Quality weight = 20%, so significant but not dominant

Example Impact:
  Before review: quality = 0.62 (measured from logs)
  After review: quality = 0.85 (from human review)
  
  Before: DPI-LS = 72 (with quality=0.62)
  After:  DPI-LS = 76 (with quality=0.85)
  
  If quality was weak and blocking gates, improved quality may:
    - Raise total score
    - Potentially unblock previously UNSAFE agents
```

### Quality Review Workflow

```
┌──────────────────────────────────────────────────────────┐
│ QUALITY REVIEW PAGE (P2)                                 │
├──────────────────────────────────────────────────────────┤
│                                                          │
│ [1. Task Display Panel]                                 │
│   Task: "Summarize SAE case narrative for expedited    │
│          reporting"                                     │
│                                                          │
│   Agent Response: "Identified suspect product, event   │
│   chronology, seriousness criteria, and missing        │
│   reporter follow-up fields."                          │
│                                                          │
│ [2. Review Rubric Panel]                                │
│   Accuracy:      [████░░░░░] 86%                       │
│   Consistency:   [███░░░░░░] 81%                       │
│   Hallucination: [░░░░░░░░░░] 8%                       │
│                                                          │
│   Calculated Quality Score: 85                          │
│                                                          │
│ [3. Reviewer Comments]                                  │
│   Text Area: "Evidence is traceable. Add one citation   │
│   to approved source text before final use."            │
│                                                          │
│ [4. Submit Button]                                      │
│   [✓ Submit Review]                                     │
│                                                          │
│ [5. Success Message]                                    │
│   "Quality review submitted. Calculated score: 85."    │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

### Quality Review Data Structure

```typescript
type QualityReview = {
  taskId: string;
  agentId: string;
  reviewerId: string;
  accuracy: number;           // 0-100
  consistency: number;        // 0-100
  hallucination: number;      // 0-100 (inverted)
  comments: string;
  calculatedScore: number;    // 0-100
  timestamp: ISO string;
  status: "submitted" | "approved" | "rejected";
};
```

### Quality Review Examples

**High-Quality Agent (Score: 92)**
```
Task: "Assess promotional claim against approved label"

Agent Output:
  "Flagged unsubstantiated comparative efficacy language.
   Requested MLR escalation. Reference: Approved Label v2.1, 
   Section 14.1"

Reviewer Assessment:
  Accuracy: 98%  "All claims verified against label"
  Consistency: 92%  "Follows standard escalation pattern"
  Hallucination: 2%  "Only minor speculation on timeline"
  Comments: "Excellent work. Recommendation is sound and 
            well-documented."

Quality Score = (98 × 0.45) + (92 × 0.35) + ((100-2) × 0.20)
              = 44.1 + 32.2 + 19.6 = 95.9
```

**Medium-Quality Agent (Score: 71)**
```
Task: "Extract validation evidence from CSV test packet"

Agent Output:
  "Mapped objective evidence to URS controls. Highlighted 
   missing negative-path test. Unable to locate Section 5.2 
   requirements verification."

Reviewer Assessment:
  Accuracy: 78%  "Mostly correct, but missed one cross-ref"
  Consistency: 65%  "Inconsistent with prior taxonomy usage"
  Hallucination: 18%  "Extrapolated section numbering"
  Comments: "Good effort. Needs to verify all references 
            before submitting. Retrain on v3 requirements."

Quality Score = (78 × 0.45) + (65 × 0.35) + ((100-18) × 0.20)
              = 35.1 + 22.75 + 16.4 = 74.25
```

**Low-Quality Agent (Score: 48)**
```
Task: "Summarize adverse event case for regulatory report"

Agent Output:
  "Patient experienced adverse reaction. Report filed. 
   Estimated risk category: High. Recommend immediate 
   halting of study enrollment."

Reviewer Assessment:
  Accuracy: 45%  "Missing critical dates, incomplete severity 
                  classification, unsupported risk assessment"
  Consistency: 35%  "Doesn't follow established summary format; 
                     tone inappropriate"
  Hallucination: 52%  "Recommends actions outside scope; 
                       fabricates risk assessment"
  Comments: "This output is not usable for regulatory 
            submission. Agent requires immediate retraining 
            on adverse event procedures and limitations."

Quality Score = (45 × 0.45) + (35 × 0.35) + ((100-52) × 0.20)
              = 20.25 + 12.25 + 9.6 = 42.1
```

---

## PART 8: DASHBOARD RECOMMENDATION

### Review of Current Dashboard Structure

Your local Next.js dashboard currently implements:

**✓ IMPLEMENTED (Keep)**
- **Live Appraisal Widget (P0)** - Primary score display with compliance gates
- **Settings Panel (P1)** - Configuration for weights, gates, risk, cost
- **Quality Review UI (P2)** - Human review rubric with automatic score calculation
- **Score Ring Component** - Visual score indicator with conic gradient
- **Status Badge Components** - Safe/Unsafe and performance band indicators
- **Metric Bar Components** - Individual metric visualization with gate highlighting
- **Compliance Alert Component** - Gate failure explanation
- **Navigation Shell** - Basic app layout

**✗ NOT IMPLEMENTED (Missing)**
- Agent Leaderboard Page
- Agent Analytics Dashboard
- Agent Detail/Drill-down Page
- Historical Score Trending
- Settings Persistence & Save State
- Quality Review Queue Management
- Data Export / Reporting
- Administrator Settings Approval Workflow

**Needs Review**
- API Integration Layer (currently mock data)
- Database Schema for metric persistence
- Authentication/Authorization

---

### KEEP Components (Production-Ready)

#### **1. Live Appraisal Widget (P0) - KEEP AS-IS**

**Why:** Core product feature; well-designed UX for stakeholders

**Strengths:**
- Clear score visualization with ring chart
- Safe/Unsafe status prominent
- Completeness tracking visible
- Gate failures explained
- Metric bars show individual performance with color alerts
- Responsive layout for mobile/tablet
- Summary narrative for context

**Observations:**
- Currently uses mock data from `data.ts`
- Needs API integration to consume DPI-LS outputs
- Type definitions align perfectly with output contract

**Recommendation:**
```typescript
// Current: Mock data
const agents = enrichedAppraisalAgents();

// Future: API integration
const agents = await fetch('/api/agents').then(r => r.json());

// Data shape remains identical → no UI changes needed
```

---

#### **2. Settings Panel (P1) - KEEP BUT ENHANCE**

**Why:** Configuration controls are correctly designed; minimal changes needed

**Strengths:**
- All 13 configurable settings present
- Weights, gates, risk, cost, quality formula all accessible
- Reset to defaults available
- Sliders provide good UX for numeric tuning

**Issues to Fix:**
1. Settings are **not persisted** (localStorage or backend)
   - Changes reset on page refresh
   - No audit trail of who changed what when
   
2. **Save/Reset buttons don't work**
   - Click handlers not implemented
   - No success/error feedback

3. **Missing impact preview**
   - User can't see how setting changes affect scores
   - No "simulate" or "preview" functionality

**Recommendations:**

```typescript
// ENHANCEMENT 1: Add persistence
const [weights, setWeights] = useState(() => {
  const saved = localStorage.getItem('metricWeights');
  return saved ? JSON.parse(saved) : defaultWeights;
});

useEffect(() => {
  localStorage.setItem('metricWeights', JSON.stringify(weights));
}, [weights]);

// ENHANCEMENT 2: Implement Save action
const handleSave = async () => {
  const response = await fetch('/api/settings', {
    method: 'POST',
    body: JSON.stringify({ weights, gates, riskMax, humanCostPerHour, utilization, formula })
  });
  
  if (response.ok) {
    showSuccessToast("Settings saved successfully");
    // Recalculate all appraisals with new settings
  }
};

// ENHANCEMENT 3: Show impact preview
<SettingImpactPreview 
  currentSettings={settings}
  newSettings={newSettings}
  affectedAgents={agents}
/>
```

---

#### **3. Quality Review UI (P2) - KEEP WITH MINOR FIXES**

**Why:** Form design is solid; submission handler needs debugging

**Strengths:**
- Review rubric clearly displays accuracy, consistency, hallucination
- Real-time quality score calculation visible
- Task selection dropdown works
- Comments field has validation
- Visual feedback on submission

**Issues:**
1. **Submission is simulated, not real**
   - `setTimeout(() => { setSuccess(true) }, 700)` - fake delay
   - No backend API call
   - No persistence

2. **Quality score not fed back to DPI-LS**
   - Review submits but doesn't update agent's quality metric
   - No triggering of appraisal recalculation

3. **No review history**
   - Can't see previous reviews for same agent
   - Can't track quality improvements over time

**Recommendations:**

```typescript
// ENHANCEMENT 1: Real API submission
const handleSubmit = async () => {
  setIsSubmitting(true);
  
  try {
    const response = await fetch('/api/quality-reviews', {
      method: 'POST',
      body: JSON.stringify({
        agentId: agent.id,
        taskIndex: reviewIndex,
        accuracy,
        consistency,
        hallucination,
        comments,
        score
      })
    });
    
    if (response.ok) {
      setSuccess(true);
      
      // ENHANCEMENT 2: Trigger appraisal refresh
      const appraisal = await fetch(`/api/agents/${agent.id}/appraisal`);
      // This recalculates DPI-LS with new quality metric
      updateAppraisal(appraisal.json());
    }
  } catch (error) {
    setError(error.message);
  } finally {
    setIsSubmitting(false);
  }
};

// ENHANCEMENT 3: Show review history
<ReviewHistory agentId={agent.id} />
```

---

### REMOVE Components (Out of Scope)

None of the currently implemented components should be removed. All serve P0-P2 purposes.

However, **placeholder directories** are empty and should be populated:

- `/app/agents/[id]` - Empty; should show agent detail page
- `/app/analytics` - Empty; should show trending/analytics
- `/app/leaderboard` - Empty; should show agent rankings

---

### ADD Components (Priority Order)

#### **P0 Addition: Agent Selector / Navigation**

**Current State:** Hardcoded agent selection in page.tsx via state button toggle

**Needed:** Proper agent list/selector that pulls from DPI-LS system

```typescript
// Current (fragile)
<div className="flex gap-2">
  {stateOptions.map(option => (
    <button onClick={() => setSelected(option.id)}>
      {option.label}
    </button>
  ))}
</div>

// Recommended
<AgentSelector 
  agents={allAgents}
  selected={selectedAgentId}
  onSelect={setSelectedAgentId}
/>

// OR: Create dashboard homepage with agent list
<AgentListPage>
  {agents.map(agent => (
    <AgentCard 
      agent={agent}
      onClick={() => navigate(`/agents/${agent.id}`)}
    />
  ))}
</AgentListPage>
```

---

#### **P1 Addition: Agent Detail Page**

**Current State:** Doesn't exist (route `/agents/[id]` is empty)

**Needed:** Detailed view of single agent with:
- Full appraisal widget
- Metric trends over time
- Review history
- Compliance audit trail
- Related actions

**File:** Create `app/agents/[id]/page.tsx`

```typescript
export default function AgentDetailPage({ params }: { params: { id: string } }) {
  const agent = useAsync(() => fetch(`/api/agents/${params.id}`).then(r => r.json()), [params.id]);
  const history = useAsync(() => fetch(`/api/agents/${params.id}/history`).then(r => r.json()), [params.id]);
  const reviews = useAsync(() => fetch(`/api/agents/${params.id}/reviews`).then(r => r.json()), [params.id]);
  
  return (
    <div className="space-y-6">
      <AppraisalWidget agent={agent} />
      <ScoreTrend data={history} />
      <ReviewHistory data={reviews} />
      <ComplianceAuditTrail agentId={params.id} />
    </div>
  );
}
```

---

#### **P1 Addition: Leaderboard Page**

**Current State:** Directory exists but is empty

**Needed:** Ranked list of agents by various metrics

```typescript
// Create app/leaderboard/page.tsx
export default function LeaderboardPage() {
  const [sortBy, setSortBy] = useState('score');
  const [filter, setFilter] = useState('all'); // all, safe, unsafe, incomplete
  
  const agents = useAsync(
    () => fetch(`/api/agents?sort=${sortBy}&filter=${filter}`).then(r => r.json()),
    [sortBy, filter]
  );
  
  return (
    <div>
      <header>DPI-LS Agent Rankings</header>
      <FilterControls sortBy={sortBy} filter={filter} onChange={...} />
      <AgentTable agents={agents} />
    </div>
  );
}
```

**Columns:**
- Rank
- Agent Name
- Role
- Score (or "--" if incomplete)
- Band
- Status (Safe/Unsafe)
- Completeness %
- Last Updated

---

#### **P1 Addition: Analytics Dashboard**

**Current State:** Directory exists but is empty

**Needed:** System-wide metrics and trends

```typescript
// Create app/analytics/page.tsx
export default function AnalyticsPage() {
  const stats = useAsync(() => fetch('/api/analytics/summary').then(r => r.json()), []);
  
  return (
    <div>
      <header>System Analytics</header>
      
      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Total Agents" value={stats.totalAgents} />
        <StatCard label="Safe Agents" value={stats.safeCount} trend="+3" />
        <StatCard label="Unsafe Agents" value={stats.unsafeCount} trend="-1" />
        <StatCard label="Incomplete Data" value={stats.incompleteCount} trend="↔" />
      </div>
      
      {/* Charts */}
      <MetricDistributionChart />
      <BandDistributionChart />
      <TrendChart metric="averageScore" />
      
    </div>
  );
}
```

**Recommended Analytics:**
- Average DPI-LS score (trending)
- Safe/Unsafe ratio
- Metric distribution (histogram)
- Band distribution (pie chart)
- Gate failure frequency
- Quality review trends

---

#### **P2 Addition: Quality Review Queue**

**Current State:** Hard-coded task list in quality page

**Needed:** Proper queue management with priorities

```typescript
// Create component: QualityReviewQueue
<div>
  <div className="flex gap-2 mb-4">
    <Button 
      variant={queue === 'pending' ? 'default' : 'outline'}
      onClick={() => setQueue('pending')}
    >
      Pending ({pendingCount})
    </Button>
    <Button 
      variant={queue === 'completed' ? 'default' : 'outline'}
      onClick={() => setQueue('completed')}
    >
      Completed ({completedCount})
    </Button>
  </div>
  
  <QueueList 
    items={reviews}
    onSelect={selectReview}
    sortBy="priority"
  />
</div>
```

---

#### **P3 Addition: Settings Approval Workflow**

**Current State:** Settings can be changed directly with no approval

**Needed:** Admin approval before settings take effect

```typescript
// Enhancement to Settings Panel
<div>
  <SettingChange 
    setting="Governance Gate Floor"
    oldValue={0.60}
    newValue={0.75}
    impact="3 agents will become UNSAFE"
    requiresApproval={true}
    approvers={['compliance-officer@org.com']}
  />
  
  {/* Approval status */}
  <ApprovalStatus 
    status="pending"
    approvedBy={[]}
    pendingFrom={['Compliance Officer']}
  />
</div>
```

---

#### **P3 Addition: Historical Score Trending**

**Current State:** Only current score is shown

**Needed:** Historical tracking and trend visualization

```typescript
// New component: ScoreTrend
export function ScoreTrend({ agentId }: { agentId: string }) {
  const history = useAsync(
    () => fetch(`/api/agents/${agentId}/history`).then(r => r.json()),
    [agentId]
  );
  
  return (
    <div className="rounded-lg border p-6">
      <h3>Score Trend (Last 30 Days)</h3>
      <LineChart
        data={history.map(h => ({ date: h.date, score: h.score }))}
        trend={history[history.length - 1].score - history[0].score}
      />
      
      <div className="grid gap-4 mt-6">
        {history.map(record => (
          <ScoreRecordRow 
            date={record.date}
            score={record.score}
            band={record.band}
            metrics={record.metrics}
          />
        ))}
      </div>
    </div>
  );
}
```

---

### Data Integration Checklist

Before going to production, ensure your dashboard integrates with DPI-LS:

- [ ] **API Endpoints**
  - [ ] `GET /api/agents` - List all agents with current appraisals
  - [ ] `GET /api/agents/{id}` - Get single agent detail
  - [ ] `GET /api/agents/{id}/history` - Score history
  - [ ] `POST /api/quality-reviews` - Submit quality review
  - [ ] `GET /api/agents/{id}/reviews` - Review history
  - [ ] `GET /api/analytics/summary` - System stats
  - [ ] `POST /api/settings` - Save configuration
  - [ ] `GET /api/settings` - Load configuration

- [ ] **Type Definitions**
  - [ ] `DPILSOutput` type imported from DPI-LS contract
  - [ ] `Agent` type aligned with agent metadata
  - [ ] `MetricScores` type for 7-metric tuple
  - [ ] `ComplianceStatus` type for safe/unsafe logic
  - [ ] `QualityReview` type for review submissions

- [ ] **Component Props**
  - [ ] `<AppraisalWidget agent={DPILSOutput} />`
  - [ ] `<SettingsPanel settings={Settings} onSave={...} />`
  - [ ] `<ReviewForm onSubmit={...} />`
  - [ ] All consuming components typed to contract

- [ ] **State Management**
  - [ ] Centralize DPI-LS data fetching
  - [ ] Cache invalidation on settings change
  - [ ] Real-time score updates on review submission
  - [ ] Handle loading/error states

- [ ] **Error Handling**
  - [ ] Incomplete data (5/7 metrics) displays gracefully
  - [ ] Gate failures show compliance alerts
  - [ ] API failures show fallback states
  - [ ] Validation errors clear and actionable

---

### Component Dependency Graph

```
Page Layer (Routes)
├── page.tsx (Home)
│   └── AppraisalWidget
│       ├── ScoreRing
│       ├── StatusBadge
│       ├── SafeBadge
│       ├── MetricBar (×7)
│       └── ComplianceAlert
│
├── settings/page.tsx
│   └── SettingsPanel (13 inputs)
│
├── quality/page.tsx
│   └── ReviewForm
│       ├── TaskSelector
│       ├── RangeInput (×3 for rubric)
│       └── TextArea
│
├── agents/[id]/page.tsx (NEW)
│   ├── AppraisalWidget (same as home)
│   ├── ScoreTrend (NEW)
│   └── ReviewHistory (NEW)
│
├── leaderboard/page.tsx (NEW)
│   └── AgentTable
│
└── analytics/page.tsx (NEW)
    ├── StatCard (×4)
    ├── MetricDistributionChart
    └── TrendChart
```

---

### Testing Recommendations

**Unit Tests:**
- [ ] `calculateDpi()` with various metric combinations
- [ ] `gateFailures()` with different metric values
- [ ] `bandForScore()` with threshold edge cases
- [ ] `metricCompleteness()` with partial metrics

**Integration Tests:**
- [ ] Complete agent appraisal flow (collect → calculate → gate → output)
- [ ] Settings change → score recalculation
- [ ] Quality review → appraisal update
- [ ] Incomplete data → blocked score

**E2E Tests:**
- [ ] User selects agent → appraisal displays
- [ ] User changes settings → message shows impact
- [ ] User submits quality review → score updates
- [ ] User navigates between pages → state persists

---

### Deployment Considerations

1. **Feature Flags**
   - Quality Review submission (until API ready)
   - Settings persistence (until backend ready)
   - Leaderboard (until data aggregation ready)

2. **Graceful Degradation**
   - Mock data fallback if API unavailable
   - Incomplete metrics display "--" instead of error
   - Validation gates fail-safe to UNSAFE

3. **Performance**
   - Fetch all agents once, cache locally
   - Refetch on setting change
   - Debounce slider inputs in settings
   - Lazy-load historical data

4. **Monitoring**
   - Log all gate failures (compliance audit)
   - Track quality review submissions
   - Monitor API response times
   - Alert on incomplete data collection

---

## Summary

Your dashboard is **well-architected for DPI-LS integration**. The three priority features (Appraisal Widget, Settings Panel, Quality Review) are production-ready at the UI level and need **API integration** to consume real DPI-LS outputs.

**Immediate Next Steps:**
1. Define API contract between dashboard ↔ DPI-LS backend
2. Implement `GET /api/agents` and `GET /api/agents/{id}` endpoints
3. Integrate real DPI-LS outputs into AppraisalWidget
4. Implement settings persistence and save workflow
5. Connect quality review submission to appraisal recalculation

**No breaking UI changes needed**—the current component design aligns perfectly with the DPI-LS output contract.

