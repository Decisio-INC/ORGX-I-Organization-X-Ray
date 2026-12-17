import { createHash } from "node:crypto";
import { getApplicableQuestions } from "../domain/questionnaire";
import {
  AssessmentAnswerInput,
  CanonicalDiagnosticObject,
  CompanyProfileRecord,
  ContradictionFlag,
  DIMENSION_KEYS,
  DIMENSION_METADATA,
  DiagnosticDimensionResult,
  DiagnosticFinding,
  DiagnosticRecommendation,
  EvidenceItem,
  METHODOLOGY_VERSION,
  MaturityBand,
  QuestionDefinition,
} from "../domain/types";

export function scoreToMaturityBand(score: number): MaturityBand {
  if (score < 40) return "Critical";
  if (score < 60) return "Developing";
  if (score < 75) return "Established";
  if (score < 90) return "Advanced";
  return "Leading";
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function normalizeQuestionScore(
  numericValue: number,
  reverseScored?: boolean
): number {
  const effective = reverseScored ? 6 - numericValue : numericValue;
  return ((effective - 1) / 4) * 100;
}

function confidenceMultiplier(rating: "high" | "medium" | "low"): number {
  if (rating === "high") return 1.0;
  if (rating === "medium") return 0.88;
  return 0.72;
}

function detectContradictions(
  answersById: Map<string, AssessmentAnswerInput>
): ContradictionFlag[] {
  const flags: ContradictionFlag[] = [];

  const strClarity = answersById.get("str_role_clarity")?.numericValue;
  const strFounder = answersById.get("str_founder_dependency")?.numericValue;
  if (strClarity && strFounder && strClarity >= 4 && strFounder >= 4) {
    flags.push({
      id: "contra_str_clarity_founder",
      dimensionKey: "structure",
      questionIds: ["str_role_clarity", "str_founder_dependency"],
      severity: "high",
      description:
        "High declared role clarity (score >= 4) conflicts with daily founder operational intervention (friction >= 4), indicating informal escalation overrides nominal ownership.",
    });
  }

  const decRights = answersById.get("dec_rights_clarity")?.numericValue;
  const decBottleneck = answersById.get("dec_founder_bottleneck")?.numericValue;
  if (decRights && decBottleneck && decRights >= 4 && decBottleneck >= 4) {
    flags.push({
      id: "contra_dec_rights_bottleneck",
      dimensionKey: "decision_making",
      questionIds: ["dec_rights_clarity", "dec_founder_bottleneck"],
      severity: "high",
      description:
        "Decision rights are rated as well-defined (>= 4), yet strategic and operational choices still stall waiting for founder sign-off (>= 4).",
    });
  }

  const colFlow = answersById.get("col_info_flow")?.numericValue;
  const colMeetings = answersById.get("col_meeting_load")?.numericValue;
  if (colFlow && colMeetings && colFlow >= 4 && colMeetings <= 2) {
    flags.push({
      id: "contra_col_flow_meetings",
      dimensionKey: "collaboration",
      questionIds: ["col_info_flow", "col_meeting_load"],
      severity: "moderate",
      description:
        "Context appears to reach teams (>= 4), but heavy synchronous meeting load (<= 2) suggests alignment depends on expensive real-time meetings rather than scalable async flow.",
    });
  }

  const opsManual = answersById.get("ops_manual_toil")?.numericValue;
  const aiStd = answersById.get("ai_workflow_standardization")?.numericValue;
  if (opsManual && aiStd && opsManual >= 4 && aiStd >= 4) {
    flags.push({
      id: "contra_ops_manual_vs_std",
      dimensionKey: "operational_flow",
      questionIds: ["ops_manual_toil", "ai_workflow_standardization"],
      severity: "moderate",
      description:
        "Workflows are rated as standardized (>= 4) while heavy manual toil persists (>= 4) — indicating immediate, low-risk automation upside.",
    });
  }

  return flags;
}

function buildBaselineRecommendations(
  dimensions: DiagnosticDimensionResult[],
  contradictions: ContradictionFlag[],
  evidenceItems: EvidenceItem[]
): DiagnosticRecommendation[] {
  const recs: DiagnosticRecommendation[] = [];

  for (const dim of dimensions) {
    const dimEvidence = evidenceItems
      .filter((e) => e.dimensionKey === dim.dimensionKey && e.polarity === "friction")
      .map((e) => e.id);

    if (dim.score >= 70 && dim.contradictions.length === 0) continue;

    if (dim.dimensionKey === "decision_making") {
      recs.push({
        id: "rec_dec_thresholds",
        dimensionKey: "decision_making",
        priority: dim.score < 50 ? "P0" : "P1",
        complexity: "low",
        title: "Establish Explicit Two-Way vs One-Way Door Decision Thresholds",
        whatIsHappening:
          dim.contradictions.length > 0
            ? "Nominal role clarity coexists with founder approval bottlenecks on reversible decisions."
            : `Decision-Making scored ${dim.score}/100 (${dim.maturityBand}), indicating approval latency or centralized escalation.`,
        whyItMatters:
          "When reversible decisions queue behind leadership, execution velocity drops linearly with headcount.",
        expectedBenefit:
          "Hypothesis: Shifting reversible decisions below a defined financial/risk threshold to team owners can cut approval cycle times substantially within 30 days.",
        suggestedNextAction:
          "Publish a 1-page Decision Rights Matrix separating Type-1 (irreversible, founder-involved) from Type-2 (reversible, team-owned) choices.",
        risksAndDependencies:
          "Requires leadership willingness to tolerate bounded variance and transparent post-hoc metrics.",
        evidenceIds: dimEvidence,
      });
    } else if (dim.dimensionKey === "structure") {
      recs.push({
        id: "rec_str_value_streams",
        dimensionKey: "structure",
        priority: dim.score < 50 ? "P0" : "P1",
        complexity: "medium",
        title: "Decouple Cross-Functional Squads Around End-to-End Outcomes",
        whatIsHappening: `Organizational Structure scored ${dim.score}/100 (${dim.maturityBand}), signaling role ambiguity, siloed handoffs, or founder-hub dependency.`,
        whyItMatters:
          "Hub-and-spoke structures force founders to act as human routers between functional silos.",
        expectedBenefit:
          "Reduces cross-department escalation load and clarifies single-threaded ownership for customer outcomes.",
        suggestedNextAction:
          "Audit the top 3 recurring cross-team escalations from the past 30 days and assign one single-threaded owner per outcome.",
        risksAndDependencies:
          "Requires clear shared KPIs so functional specialists remain aligned on technical/quality standards.",
        evidenceIds: dimEvidence,
      });
    } else if (dim.dimensionKey === "collaboration") {
      recs.push({
        id: "rec_col_async_protocol",
        dimensionKey: "collaboration",
        priority: dim.score < 50 ? "P0" : "P1",
        complexity: "low",
        title: "Replace Status Meetings with Written Async Decision Memos",
        whatIsHappening: `Collaboration & Coordination scored ${dim.score}/100 (${dim.maturityBand}), reflecting coordination overhead or synchronous meeting load.`,
        whyItMatters:
          "Status meetings consume maker hours and hide undocumented institutional memory that AI agents also need.",
        expectedBenefit:
          "Reclaims deep-work capacity while building a searchable organizational memory layer.",
        suggestedNextAction:
          "Convert recurring status syncs into structured weekly async briefs with explicit blockers and decision requests.",
        risksAndDependencies:
          "Requires crisp writing norms and visible leader adoption of async updates.",
        evidenceIds: dimEvidence,
      });
    } else if (dim.dimensionKey === "operational_flow") {
      recs.push({
        id: "rec_ops_bottleneck_elimination",
        dimensionKey: "operational_flow",
        priority: dim.score < 50 ? "P0" : "P1",
        complexity: "medium",
        title: "Instrument Core Handoffs and Eliminate Top Manual Toil Loop",
        whatIsHappening: `Operational Flow scored ${dim.score}/100 (${dim.maturityBand}), indicating rework, waiting queues, or manual glue work.`,
        whyItMatters:
          "Scaling headcount onto high-rework workflows compounds operational drag instead of throughput.",
        expectedBenefit:
          "Exposes queue bottlenecks early and frees operational capacity prior to automation.",
        suggestedNextAction:
          "Map the single highest-volume workflow end-to-end, assign an explicit process owner, and enforce an upstream definition-of-ready.",
        risksAndDependencies:
          "Do not automate an unstandardized workflow before clarifying exception paths.",
        evidenceIds: dimEvidence,
      });
    } else if (dim.dimensionKey === "adaptability") {
      recs.push({
        id: "rec_adp_bounded_experiments",
        dimensionKey: "adaptability",
        priority: dim.score < 50 ? "P1" : "P2",
        complexity: "medium",
        title: "Institute Bounded Edge Experimentation and Double-Loop Retrospectives",
        whatIsHappening: `Organizational Adaptability scored ${dim.score}/100 (${dim.maturityBand}), suggesting slow feedback loops or centralized experiment gating.`,
        whyItMatters:
          "Complex adaptive organizations learn fastest at the customer edge within clear strategic guardrails.",
        expectedBenefit:
          "Accelerates organizational learning velocity and resilience under market uncertainty.",
        suggestedNextAction:
          "Define a pre-approved experimentation budget/blast-radius rule and track one concrete process change per retrospective.",
        risksAndDependencies:
          "Requires blameless post-mortem discipline and explicit strategic intent.",
        evidenceIds: dimEvidence,
      });
    } else if (dim.dimensionKey === "ai_readiness") {
      recs.push({
        id: "rec_ai_data_governance",
        dimensionKey: "ai_readiness",
        priority: dim.score < 50 ? "P0" : "P1",
        complexity: "medium",
        title: "Establish AI Governance Guardrails and API-First Workflow Telemetry",
        whatIsHappening: `AI & Automation Readiness scored ${dim.score}/100 (${dim.maturityBand}), reflecting data fragmentation or missing agent governance.`,
        whyItMatters:
          "Deploying AI agents without structured data access and human-approval gates creates security and reliability risks.",
        expectedBenefit:
          "Unlocks safe, high-ROI human-agent workflows starting with standardized, repetitive operations.",
        suggestedNextAction:
          "Publish an approved-tools & data-boundary policy and pilot one bounded agent workflow with human-in-the-loop review.",
        risksAndDependencies:
          "Depends on clean canonical identifiers across CRM, ticketing, and internal knowledge bases.",
        evidenceIds: dimEvidence,
      });
    }
  }

  if (contradictions.length > 0 && recs.length === 0) {
    recs.push({
      id: "rec_resolve_contradictions",
      dimensionKey: contradictions[0].dimensionKey,
      priority: "P1",
      complexity: "low",
      title: "Resolve Structural Tension Between Formal Policy and Daily Practice",
      whatIsHappening: contradictions[0].description,
      whyItMatters:
        "Hidden gaps between documented norms and lived execution create silent organizational friction.",
      expectedBenefit:
        "Aligns leadership intent with front-line operating reality.",
      suggestedNextAction:
        "Review the flagged contradiction with functional leads during your next operating review.",
      risksAndDependencies: "Requires candid qualitative verification from team leads.",
      evidenceIds: [],
    });
  }

  return recs;
}

export interface ComputeDiagnosticInput {
  assessmentId: string;
  organizationId: string;
  organizationName: string;
  profile: CompanyProfileRecord;
  answers: AssessmentAnswerInput[];
  generatedAt?: string;
}

export function computeDeterministicDiagnostic(
  input: ComputeDiagnosticInput
): CanonicalDiagnosticObject {
  const generatedAt = input.generatedAt ?? new Date().toISOString();
  const applicableQuestions = getApplicableQuestions(input.profile.headcountBand);
  const questionById = new Map<string, QuestionDefinition>(
    applicableQuestions.map((q) => [q.id, q])
  );

  const answersById = new Map<string, AssessmentAnswerInput>();
  for (const ans of input.answers) {
    if (questionById.has(ans.questionId)) {
      answersById.set(ans.questionId, ans);
    }
  }

  const contradictions = detectContradictions(answersById);
  const evidenceItems: EvidenceItem[] = [
    {
      id: "ev_profile_context",
      sourceType: "company_profile",
      sourceRef: `company_profile:${input.organizationId}`,
      dimensionKey: "structure",
      claim: `Organization operates as ${input.profile.operatingModelType} at ${input.profile.growthStage} stage (${input.profile.headcountBand} headcount) in ${input.profile.industry}. Primary stated challenge: "${input.profile.primaryChallenge}"`,
      polarity: "neutral",
      weight: 1.0,
    },
  ];

  const dimensions: DiagnosticDimensionResult[] = [];
  const findings: DiagnosticFinding[] = [];
  const limitations: string[] = [
    "Proprietary Diagnostic Indicator (Methodology v1.0.0): Scores are deterministic organizational indicators, not externally validated scientific psychometric measurements.",
  ];

  for (const dimKey of DIMENSION_KEYS) {
    const dimQuestions = applicableQuestions.filter((q) => q.dimensionKey === dimKey);
    const dimContradictions = contradictions.filter((c) => c.dimensionKey === dimKey);

    let weightedSum = 0;
    let totalWeight = 0;
    let answeredCount = 0;
    let confidenceSum = 0;
    let textEvidenceCount = 0;
    const missingTopics: string[] = [];

    for (const q of dimQuestions) {
      const ans = answersById.get(q.id);
      if (!ans || ans.numericValue == null) {
        missingTopics.push(q.prompt);
        continue;
      }

      answeredCount += 1;
      const normalized = normalizeQuestionScore(ans.numericValue, q.reverseScored);
      weightedSum += normalized * q.weight;
      totalWeight += q.weight;
      confidenceSum += confidenceMultiplier(ans.confidenceSelfRating ?? "medium");

      const hasText = Boolean(ans.textEvidence && ans.textEvidence.trim().length > 0);
      if (hasText) textEvidenceCount += 1;

      const polarity: EvidenceItem["polarity"] =
        normalized <= 35 ? "friction" : normalized >= 70 ? "strength" : "neutral";

      evidenceItems.push({
        id: `ev_${q.id}`,
        sourceType: "questionnaire_answer",
        sourceRef: q.id,
        dimensionKey: dimKey,
        claim: `${q.prompt} -> Rated ${ans.numericValue}/5 (${q.scaleLabels[ans.numericValue as 1 | 2 | 3 | 4 | 5]}), normalized health ${round2(normalized)}/100.${hasText ? ` Evidence note: "${ans.textEvidence?.trim()}"` : ""}`,
        polarity,
        weight: q.weight,
      });
    }

    const applicableCount = dimQuestions.length;
    const score = totalWeight > 0 ? round2(weightedSum / totalWeight) : 0;
    const baseCoverage =
      applicableCount > 0 ? (answeredCount / applicableCount) * 100 : 100;
    const evidenceBonus =
      applicableCount > 0 ? (textEvidenceCount / applicableCount) * 10 : 0;
    const evidenceCoverage = round2(Math.min(100, baseCoverage + (answeredCount > 0 ? evidenceBonus : 0)));

    const avgSelfConfidence = answeredCount > 0 ? confidenceSum / answeredCount : 0;
    const rawConfidence =
      answeredCount > 0
        ? baseCoverage * avgSelfConfidence - dimContradictions.length * 10
        : 0;
    const confidenceScore = round2(
      answeredCount > 0 ? Math.max(15, Math.min(100, rawConfidence)) : 0
    );

    const maturityBand = scoreToMaturityBand(score);
    dimensions.push({
      dimensionKey: dimKey,
      label: DIMENSION_METADATA[dimKey].label,
      score,
      maturityBand,
      answeredCount,
      applicableCount,
      evidenceCoverage,
      confidenceScore,
      contradictions: dimContradictions,
      missingTopics,
    });

    const dimEvIds = evidenceItems
      .filter((e) => e.dimensionKey === dimKey && e.sourceType === "questionnaire_answer")
      .map((e) => e.id);

    if (answeredCount > 0) {
      findings.push({
        id: `finding_${dimKey}_baseline`,
        dimensionKey: dimKey,
        epistemicStatus: "fact",
        severity:
          score < 40
            ? "critical"
            : score < 60
              ? "high"
              : score < 75
                ? "moderate"
                : "positive",
        title: `${DIMENSION_METADATA[dimKey].label}: ${score}/100 (${maturityBand})`,
        summary: `Based on ${answeredCount} of ${applicableCount} applicable indicators (${round2(baseCoverage)}% base coverage), ${DIMENSION_METADATA[dimKey].label} sits in the ${maturityBand} band.${dimContradictions.length > 0 ? ` ${dimContradictions.length} structural contradiction(s) detected.` : ""}`,
        evidenceIds: dimEvIds,
        confidence: confidenceScore,
      });
    }

    if (missingTopics.length > 0) {
      limitations.push(
        `${DIMENSION_METADATA[dimKey].label}: ${missingTopics.length} applicable question(s) unanswered, reducing confidence.`
      );
    }
  }

  for (const contra of contradictions) {
    findings.push({
      id: `finding_${contra.id}`,
      dimensionKey: contra.dimensionKey,
      epistemicStatus: "inference",
      severity: contra.severity === "high" ? "high" : "moderate",
      title: `Detected Tension in ${DIMENSION_METADATA[contra.dimensionKey].shortLabel}`,
      summary: contra.description,
      evidenceIds: contra.questionIds.map((id) => `ev_${id}`),
      confidence: 80,
    });
  }

  const overallScore = round2(
    dimensions.reduce((acc, d) => acc + d.score, 0) / dimensions.length
  );
  const overallCoverage = round2(
    dimensions.reduce((acc, d) => acc + d.evidenceCoverage, 0) / dimensions.length
  );
  const overallConfidence = round2(
    dimensions.reduce((acc, d) => acc + d.confidenceScore, 0) / dimensions.length
  );

  const recommendations = buildBaselineRecommendations(
    dimensions,
    contradictions,
    evidenceItems
  );

  const payloadForHash = JSON.stringify({
    assessmentId: input.assessmentId,
    methodologyVersion: METHODOLOGY_VERSION,
    overallScore,
    dimensions: dimensions.map((d) => ({
      k: d.dimensionKey,
      s: d.score,
      c: d.confidenceScore,
    })),
    contradictions: contradictions.map((c) => c.id),
  });
  const checksum = createHash("sha256").update(payloadForHash).digest("hex");

  return {
    schemaVersion: "1.0.0",
    assessmentId: input.assessmentId,
    organizationId: input.organizationId,
    organizationName: input.organizationName,
    methodologyVersion: METHODOLOGY_VERSION,
    methodologyLabel:
      "ORGX Proprietary Organizational Diagnostic Indicator v1.0.0 (Deterministic Baseline)",
    modelVersion: "deterministic-engine-v1",
    promptVersion: "none",
    generatedAt,
    checksum,
    overallScore,
    maturityBand: scoreToMaturityBand(overallScore),
    evidenceCoverage: overallCoverage,
    confidenceScore: overallConfidence,
    contradictionCount: contradictions.length,
    dimensions,
    contradictions,
    evidenceItems,
    findings,
    recommendations,
    limitations,
  };
}
