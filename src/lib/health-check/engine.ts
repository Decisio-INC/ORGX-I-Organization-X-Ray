import {
  DIMENSION_KEYS,
  DIMENSION_METADATA,
  DimensionKey,
  MaturityBand,
} from "../domain/types";
import { scoreToMaturityBand } from "../scoring/engine";

export interface HealthCheckQuestion {
  id: string;
  dimensionKey: DimensionKey;
  prompt: string;
  frictionSignalLabel: string;
  reverseScored?: boolean;
}

export const HEALTH_CHECK_QUESTIONS: HealthCheckQuestion[] = [
  // 1. Structure
  {
    id: "hc_str_ownership",
    dimensionKey: "structure",
    prompt: "Accountability for end-to-end customer outcomes is clearly owned without overlapping reporting lines.",
    frictionSignalLabel: "Ambiguous end-to-end ownership across squads and functions",
  },
  {
    id: "hc_str_layers",
    dimensionKey: "structure",
    prompt: "Work routinely slows down waiting on hierarchy handoffs or middle-layer coordination.",
    frictionSignalLabel: "Structural hierarchy drag delaying cross-team execution",
    reverseScored: true,
  },
  // 2. Decision-Making
  {
    id: "hc_dec_founder",
    dimensionKey: "decision_making",
    prompt: "Reversible operational and pricing decisions stall unless approved directly by the founder or CEO.",
    frictionSignalLabel: "Founder approval bottleneck stalling reversible operating decisions",
    reverseScored: true,
  },
  {
    id: "hc_dec_rights",
    dimensionKey: "decision_making",
    prompt: "Team leads know exact financial and risk thresholds within which they can decide autonomously.",
    frictionSignalLabel: "Undefined decision-right thresholds driving upward escalations",
  },
  // 3. Collaboration & Coordination
  {
    id: "hc_col_meetings",
    dimensionKey: "collaboration",
    prompt: "Recurring status and alignment meetings consume a growing share of senior builders' week.",
    frictionSignalLabel: "Escalating synchronous meeting tax crowding out deep execution",
    reverseScored: true,
  },
  {
    id: "hc_col_handoffs",
    dimensionKey: "collaboration",
    prompt: "Cross-functional teams share real-time context asynchronously without dropped handoffs.",
    frictionSignalLabel: "Cross-functional information friction and siloed context",
  },
  // 4. Operational Flow
  {
    id: "hc_ops_rework",
    dimensionKey: "operational_flow",
    prompt: "Core delivery workflows require repeated manual follow-ups, spreadsheet fixes, or rework.",
    frictionSignalLabel: "Manual process handoffs generating avoidable operational rework",
    reverseScored: true,
  },
  {
    id: "hc_ops_visibility",
    dimensionKey: "operational_flow",
    prompt: "Leadership can inspect operational bottlenecks and cycle times without asking managers to compile slides.",
    frictionSignalLabel: "Low real-time operational visibility across core workflows",
  },
  // 5. Adaptability
  {
    id: "hc_adp_reorg",
    dimensionKey: "adaptability",
    prompt: "We can reallocate people and priorities to a new strategic bet within weeks rather than quarters.",
    frictionSignalLabel: "Slow capital and talent reallocation cadence under shifting markets",
  },
  {
    id: "hc_adp_feedback",
    dimensionKey: "adaptability",
    prompt: "Post-mortems and customer telemetry rapidly update how teams actually work.",
    frictionSignalLabel: "Weak organizational learning loops between market signals and operations",
  },
  // 6. AI & Automation Readiness
  {
    id: "hc_ai_standards",
    dimensionKey: "ai_readiness",
    prompt: "Key operational processes and data identifiers are clean and standardized enough for agentic workflows.",
    frictionSignalLabel: "Insufficient workflow standardization blocking safe AI automation",
  },
  {
    id: "hc_ai_gov",
    dimensionKey: "ai_readiness",
    prompt: "We have clear human-in-the-loop QA gates and data governance for AI tools and agents.",
    frictionSignalLabel: "Ad-hoc AI usage lacking exception gates and governance controls",
  },
];

export interface HealthCheckDimensionPreview {
  dimensionKey: DimensionKey;
  label: string;
  score: number;
  band: MaturityBand;
}

export interface HealthCheckConversionOffer {
  recommendedProductName: string;
  recommendedTier: "deep_diagnostic" | "intelligence" | "transformation";
  priceDisplay: string;
  whatWasIdentified: string;
  whatRemainsUnknown: string[];
  whatDeeperAssessmentReveals: string[];
  additionalDeliverables: string[];
  whyUsefulNow: string;
}

export interface HealthCheckResult {
  methodologyVersion: string;
  preliminaryScore: number;
  maturityBand: MaturityBand;
  dimensions: HealthCheckDimensionPreview[];
  topThreeFrictionSignals: {
    dimensionKey: DimensionKey;
    dimensionLabel: string;
    severityScore: number;
    signal: string;
  }[];
  priorityRecommendation: {
    title: string;
    dimensionLabel: string;
    rationale: string;
    firstStep: string;
  };
  conversionOffer: HealthCheckConversionOffer;
}

const PRIORITY_RECS: Record<
  DimensionKey,
  { title: string; rationale: string; firstStep: string }
> = {
  structure: {
    title: "Establish Single-Threaded Ownership Across Value Streams",
    rationale:
      "Your preliminary pattern indicates structural coupling and unclear accountability lines as coordination complexity rises.",
    firstStep:
      "Map your top 3 recurring cross-team escalations this week and assign one accountable owner with clear boundary metrics.",
  },
  decision_making: {
    title: "Separate Reversible Operational Decisions From Executive Gates",
    rationale:
      "Founder or executive approval queues appear to be the primary brake on cycle speed.",
    firstStep:
      "Publish an explicit two-way-door delegation threshold (e.g., deal discounts and sprint trade-offs below defined limits).",
  },
  collaboration: {
    title: "Eliminate Recurring Status Rituals With Asynchronous Briefs",
    rationale:
      "Synchronous coordination overhead is absorbing high-leverage execution bandwidth across teams.",
    firstStep:
      "Audit every recurring cross-functional meeting above 4 attendees and replace status updates with standardized weekly metrics.",
  },
  operational_flow: {
    title: "Standardize High-Rework Handoffs Before Tooling Changes",
    rationale:
      "Manual follow-ups and process rework create hidden operational drag across delivery.",
    firstStep:
      "Instrument one core bottleneck workflow to measure handoff wait-time and eliminate undocumented manual steps.",
  },
  adaptability: {
    title: "Shorten Resource Reallocation & Operational Feedback Loops",
    rationale:
      "Structural rigidity slows strategic adaptation when customer or market conditions shift.",
    firstStep:
      "Institute monthly operating-model reviews tied to leading bottleneck metrics rather than annual org-chart resets.",
  },
  ai_readiness: {
    title: "Clean Data Identifiers & Governance Before Deploying AI Agents",
    rationale:
      "Deploying agents onto unstandardized workflows accelerates exception noise rather than productivity.",
    firstStep:
      "Select one high-volume repetitive workflow, define canonical input validation, and establish human exception-review gates.",
  },
};

export function scoreHealthCheck(
  answers: Record<string, number>,
  companyContext?: { companyName?: string; companySize?: string }
): HealthCheckResult {
  const dimScores: HealthCheckDimensionPreview[] = DIMENSION_KEYS.map((dimKey) => {
    const qs = HEALTH_CHECK_QUESTIONS.filter((q) => q.dimensionKey === dimKey);
    const values = qs.map((q) => {
      const raw = answers[q.id] ?? 3;
      const clamped = Math.min(5, Math.max(1, Number(raw)));
      const normalized = q.reverseScored ? 6 - clamped : clamped;
      return ((normalized - 1) / 4) * 100;
    });
    const avg = Math.round(values.reduce((a, b) => a + b, 0) / values.length);
    return {
      dimensionKey: dimKey,
      label: DIMENSION_METADATA[dimKey].label,
      score: avg,
      band: scoreToMaturityBand(avg),
    };
  });

  const preliminaryScore = Math.round(
    dimScores.reduce((sum, d) => sum + d.score, 0) / dimScores.length
  );
  const maturityBand = scoreToMaturityBand(preliminaryScore);

  const signalRankings = HEALTH_CHECK_QUESTIONS.map((q) => {
    const raw = answers[q.id] ?? 3;
    const clamped = Math.min(5, Math.max(1, Number(raw)));
    const normalized = q.reverseScored ? 6 - clamped : clamped;
    const frictionSeverity = Math.round(((5 - normalized) / 4) * 100);
    return {
      dimensionKey: q.dimensionKey,
      dimensionLabel: DIMENSION_METADATA[q.dimensionKey].label,
      severityScore: frictionSeverity,
      signal: q.frictionSignalLabel,
    };
  }).sort((a, b) => b.severityScore - a.severityScore);

  const topThreeFrictionSignals = signalRankings.slice(0, 3);
  const lowestDim = [...dimScores].sort((a, b) => a.score - b.score)[0];
  const rec = PRIORITY_RECS[lowestDim.dimensionKey];
  const companyLabel = companyContext?.companyName || "your organization";

  return {
    methodologyVersion: "v1.0.0-health-check",
    preliminaryScore,
    maturityBand,
    dimensions: dimScores,
    topThreeFrictionSignals,
    priorityRecommendation: {
      title: rec.title,
      dimensionLabel: lowestDim.label,
      rationale: rec.rationale,
      firstStep: rec.firstStep,
    },
    conversionOffer: {
      recommendedProductName: "ORGX Deep Diagnostic",
      recommendedTier: "deep_diagnostic",
      priceDisplay: "$499 one-time",
      whatWasIdentified: `${companyLabel} scored ${preliminaryScore}/100 (${maturityBand}), with primary drag concentrated in ${lowestDim.label} (${lowestDim.score}/100) and ${topThreeFrictionSignals[0]?.signal.toLowerCase()}.`,
      whatRemainsUnknown: [
        "Root-cause contradictions between stated roles and actual approval latency across leadership vs. teams",
        "Exact quantification of rework cycles and where bounded AI agents produce positive net ROI",
        "Target operating-model options calibrated to your growth stage and headcount band",
      ],
      whatDeeperAssessmentReveals: [
        "36–42 indicator adaptive diagnostic with deterministic contradiction audit",
        "Decision-bottleneck and friction mapping linked to specific intake evidence",
        "AI automation opportunity prioritization with explicit security & governance guardrails",
      ],
      additionalDeliverables: [
        "Interactive executive dashboard with Fact / Inference / Hypothesis traceability",
        "15–25 page Executive PDF Diagnostic Report",
        "12–16 slide Boardroom PowerPoint Presentation",
        "Target Operating Model & 30/60/90-day transformation roadmap",
      ],
      whyUsefulNow:
        "Addressing structural bottlenecks before adding headcount or automation prevents compounding coordination overhead over the next two quarters.",
    },
  };
}
