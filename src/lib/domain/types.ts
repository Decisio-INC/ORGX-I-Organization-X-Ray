import { z } from "zod";

export const METHODOLOGY_VERSION = "1.0.0" as const;

export const DIMENSION_KEYS = [
  "structure",
  "decision_making",
  "collaboration",
  "operational_flow",
  "adaptability",
  "ai_readiness",
] as const;

export type DimensionKey = (typeof DIMENSION_KEYS)[number];

export const DIMENSION_METADATA: Record<
  DimensionKey,
  { label: string; shortLabel: string; description: string }
> = {
  structure: {
    label: "Organizational Structure",
    shortLabel: "Structure",
    description:
      "Hierarchy, management layers, functional silos, role clarity, and structural dependency on founders.",
  },
  decision_making: {
    label: "Decision-Making",
    shortLabel: "Decisions",
    description:
      "Decision rights, approval latency, escalation patterns, founder bottlenecks, and judgment under uncertainty.",
  },
  collaboration: {
    label: "Collaboration & Coordination",
    shortLabel: "Collaboration",
    description:
      "Cross-functional alignment, information flow, meeting load, coordination overhead, and conflict resolution.",
  },
  operational_flow: {
    label: "Operational Flow",
    shortLabel: "Operations",
    description:
      "Workflow throughput, process complexity, rework rates, handoff wait times, and manual bottlenecks.",
  },
  adaptability: {
    label: "Organizational Adaptability",
    shortLabel: "Adaptability",
    description:
      "Learning velocity, experimentation discipline, feedback loops, resilience, and capacity to reorganize.",
  },
  ai_readiness: {
    label: "AI & Automation Readiness",
    shortLabel: "AI Readiness",
    description:
      "Data accessibility, workflow standardization, human-agent collaboration potential, and AI governance.",
  },
};

export type MaturityBand =
  | "Critical"
  | "Developing"
  | "Established"
  | "Advanced"
  | "Leading";

export type EpistemicStatus = "fact" | "inference" | "hypothesis";

export const HEADCOUNT_BANDS = [
  "1-9",
  "10-25",
  "26-75",
  "76-200",
  "201+",
] as const;
export type HeadcountBand = (typeof HEADCOUNT_BANDS)[number];

export const GROWTH_STAGES = [
  "pre-seed",
  "seed",
  "series-a",
  "series-b-plus",
  "profitable-scaleup",
  "services",
] as const;
export type GrowthStage = (typeof GROWTH_STAGES)[number];

export const OPERATING_MODEL_TYPES = [
  "founder-hub",
  "functional-hierarchy",
  "product-squads",
  "matrix",
  "network-adaptive",
] as const;
export type OperatingModelType = (typeof OPERATING_MODEL_TYPES)[number];

export const CompanyProfileInputSchema = z.object({
  organizationName: z.string().trim().min(2).max(120),
  industry: z.string().trim().min(2).max(80),
  headcountBand: z.enum(HEADCOUNT_BANDS),
  growthStage: z.enum(GROWTH_STAGES),
  operatingModelType: z.enum(OPERATING_MODEL_TYPES),
  primaryGeography: z.string().trim().min(2).max(80).default("International"),
  foundedYear: z.number().int().min(1900).max(2030).optional().nullable(),
  primaryChallenge: z.string().trim().min(10).max(1000),
});

export type CompanyProfileInput = z.infer<typeof CompanyProfileInputSchema>;

export interface UserRecord {
  id: string;
  email: string;
  fullName: string;
  roleTitle: string | null;
  createdAt: string;
}

export interface OrganizationRecord {
  id: string;
  name: string;
  slug: string;
  createdBy: string;
  createdAt: string;
}

export interface CompanyProfileRecord {
  id: string;
  organizationId: string;
  industry: string;
  headcountBand: HeadcountBand;
  growthStage: GrowthStage;
  operatingModelType: OperatingModelType;
  primaryGeography: string;
  foundedYear: number | null;
  primaryChallenge: string;
  updatedAt: string;
}

export const AnswerInputSchema = z.object({
  questionId: z.string().min(2).max(64),
  dimensionKey: z.enum(DIMENSION_KEYS),
  numericValue: z.number().int().min(1).max(5).nullable().optional(),
  selectedOption: z.string().max(200).nullable().optional(),
  textEvidence: z.string().max(2000).nullable().optional(),
  confidenceSelfRating: z.enum(["high", "medium", "low"]).default("medium"),
});

export type AssessmentAnswerInput = z.infer<typeof AnswerInputSchema>;

export interface QuestionDefinition {
  id: string;
  dimensionKey: DimensionKey;
  prompt: string;
  helperText: string;
  weight: number;
  reverseScored?: boolean;
  scaleLabels: {
    1: string;
    2: string;
    3: string;
    4: string;
    5: string;
  };
  applicableHeadcounts?: HeadcountBand[];
  contradictionGroup?: string;
  evidencePrompt: string;
}

export interface ContradictionFlag {
  id: string;
  dimensionKey: DimensionKey;
  questionIds: [string, string];
  severity: "moderate" | "high";
  description: string;
}

export interface EvidenceItem {
  id: string;
  sourceType: "questionnaire_answer" | "company_profile";
  sourceRef: string;
  dimensionKey: DimensionKey;
  claim: string;
  polarity: "strength" | "friction" | "neutral" | "contradiction";
  weight: number;
}

export interface DiagnosticDimensionResult {
  dimensionKey: DimensionKey;
  label: string;
  score: number;
  maturityBand: MaturityBand;
  answeredCount: number;
  applicableCount: number;
  evidenceCoverage: number;
  confidenceScore: number;
  contradictions: ContradictionFlag[];
  missingTopics: string[];
}

export interface DiagnosticFinding {
  id: string;
  dimensionKey: DimensionKey;
  epistemicStatus: EpistemicStatus;
  severity: "critical" | "high" | "moderate" | "positive";
  title: string;
  summary: string;
  evidenceIds: string[];
  confidence: number;
}

export interface DiagnosticRecommendation {
  id: string;
  dimensionKey: DimensionKey;
  priority: "P0" | "P1" | "P2";
  complexity: "low" | "medium" | "high";
  title: string;
  whatIsHappening: string;
  whyItMatters: string;
  expectedBenefit: string;
  suggestedNextAction: string;
  risksAndDependencies: string;
  evidenceIds: string[];
}

export interface AutomationOpportunity {
  id: string;
  workflowName: string;
  agentPattern: string;
  suitabilityScore: number;
  implementationComplexity: "low" | "medium" | "high";
  estimatedHoursSavedWeekly: number;
  assumptions: string;
  governanceRisks: string;
  evidenceIds: string[];
}

export interface TransformationRoadmapPhase {
  horizon: "30_day" | "60_day" | "90_day";
  objective: string;
  initiatives: string[];
  successMetrics: string[];
}

export interface TargetOperatingModelSuggestion {
  currentPattern: string;
  recommendedPattern: string;
  structuralShifts: string[];
  humanAgentBoundaries: string[];
}

export interface AgentRunRecord {
  id: string;
  assessmentId: string;
  organizationId: string;
  agentName: string;
  modelName: string;
  promptVersion: string;
  status: "queued" | "running" | "succeeded" | "failed" | "rejected_qa";
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
  latencyMs: number;
  errorMessage: string | null;
  createdAt: string;
}

export interface CanonicalDiagnosticObject {
  schemaVersion: "1.1.0" | "1.0.0";
  assessmentId: string;
  organizationId: string;
  organizationName: string;
  methodologyVersion: string;
  methodologyLabel: string;
  modelVersion: string;
  promptVersion: string;
  generatedAt: string;
  checksum: string;
  overallScore: number;
  maturityBand: MaturityBand;
  evidenceCoverage: number;
  confidenceScore: number;
  contradictionCount: number;
  executiveSummary?: string;
  dimensions: DiagnosticDimensionResult[];
  contradictions: ContradictionFlag[];
  evidenceItems: EvidenceItem[];
  findings: DiagnosticFinding[];
  recommendations: DiagnosticRecommendation[];
  automationOpportunities?: AutomationOpportunity[];
  targetOperatingModel?: TargetOperatingModelSuggestion;
  transformationRoadmap?: TransformationRoadmapPhase[];
  qaSummary?: {
    passed: boolean;
    verifiedEvidenceLinks: number;
    rejectedClaimsCount: number;
    notes: string[];
  };
  limitations: string[];
}

export interface AssessmentRecord {
  id: string;
  organizationId: string;
  createdBy: string;
  title: string;
  status: "draft" | "submitted" | "scoring" | "analyzing" | "completed" | "failed";
  methodologyVersion: string;
  modelVersion: string;
  promptVersion: string;
  overallScore: number | null;
  maturityBand: MaturityBand | null;
  evidenceCoverage: number | null;
  confidenceScore: number | null;
  contradictionCount: number;
  canonicalDiagnostic: CanonicalDiagnosticObject | null;
  submittedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}
