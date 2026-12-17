import { z } from "zod";

export const AI_PILLAR_KEYS = [
  "data_api_infrastructure",
  "workflow_standardization",
  "human_agent_culture",
  "security_governance",
  "observability_economics",
] as const;

export type AIPillarKey = (typeof AI_PILLAR_KEYS)[number];

export const AI_PILLAR_METADATA: Record<
  AIPillarKey,
  { label: string; description: string }
> = {
  data_api_infrastructure: {
    label: "Data & API Infrastructure",
    description:
      "Structured data availability, canonical identifiers, and programmatic API access across core tools.",
  },
  workflow_standardization: {
    label: "Workflow Standardization",
    description:
      "Explicit input/output rules, documented exception paths, and repeatable operational triggers.",
  },
  human_agent_culture: {
    label: "Human-Agent Operating Culture",
    description:
      "Leadership readiness to redesign roles around human-agent collaboration rather than raw headcount.",
  },
  security_governance: {
    label: "Security, Privacy & Guardrails",
    description:
      "Data-boundary policies, scoped permissions, prompt-injection awareness, and human approval gates.",
  },
  observability_economics: {
    label: "Observability & Unit Economics",
    description:
      "Quality evaluation harnesses, token/cost telemetry, error fallbacks, and safe rollback mechanisms.",
  },
};

export interface AIReadinessQuestion {
  id: string;
  pillarKey: AIPillarKey;
  prompt: string;
  scaleLabels: {
    1: string;
    2: string;
    3: string;
    4: string;
    5: string;
  };
}

export const AI_READINESS_QUESTIONS: AIReadinessQuestion[] = [
  {
    id: "data_apis",
    pillarKey: "data_api_infrastructure",
    prompt: "Are your core operational systems (CRM, ticketing, repo, billing) accessible via clean APIs?",
    scaleLabels: {
      1: "Locked in manual spreadsheets/PDFs",
      2: "Disconnected SaaS silos",
      3: "APIs exist on core systems only",
      4: "Integrated data layer with webhooks",
      5: "Unified canonical data & tool APIs",
    },
  },
  {
    id: "data_quality",
    pillarKey: "data_api_infrastructure",
    prompt: "How consistent are entity identifiers (customer IDs, project keys, owners) across tools?",
    scaleLabels: {
      1: "Manual copy-paste matching required",
      2: "Frequent duplicate/mismatched records",
      3: "Consistent in 1–2 primary tools",
      4: "Clean shared IDs across core stack",
      5: "Strictly enforced canonical schema",
    },
  },
  {
    id: "wf_rules",
    pillarKey: "workflow_standardization",
    prompt: "How clearly documented are the rules and exception cases of your highest-volume workflows?",
    scaleLabels: {
      1: "Handled ad hoc by tribal memory",
      2: "Rough checklists with constant exceptions",
      3: "Happy path documented; edge cases ad hoc",
      4: "Clear SOPs and structured exception paths",
      5: "Machine-readable deterministic rules + SLAs",
    },
  },
  {
    id: "wf_volume",
    pillarKey: "workflow_standardization",
    prompt: "Do you have high-frequency, bounded workflows (triage, reporting, QA) ready for agent assistance?",
    scaleLabels: {
      1: "Unstructured bespoke work only",
      2: "Few obvious candidates identified",
      3: "1–2 clear repetitive candidates",
      4: "Multiple quantified high-ROI candidates",
      5: "Prioritized automation backlog with owners",
    },
  },
  {
    id: "cul_intent",
    pillarKey: "human_agent_culture",
    prompt: "Is leadership actively redesigning roles around human-agent workflows?",
    scaleLabels: {
      1: "Defaulting solely to traditional hiring",
      2: "Ad-hoc individual chat usage only",
      3: "Exploring isolated team pilots",
      4: "Explicit human-agent workflow design",
      5: "AI-native operating model across teams",
    },
  },
  {
    id: "cul_capacity",
    pillarKey: "human_agent_culture",
    prompt: "Do teams have protected time and technical capability to test and iterate on agent workflows?",
    scaleLabels: {
      1: "Zero bandwidth or engineering literacy",
      2: "Interest exists, no allocated time",
      3: "One champion experimenting part-time",
      4: "Dedicated builder capacity & feedback loops",
      5: "Cross-functional AI engineering capability",
    },
  },
  {
    id: "sec_boundaries",
    pillarKey: "security_governance",
    prompt: "Do you enforce clear data-classification and approved-tool rules (preventing shadow AI leaks)?",
    scaleLabels: {
      1: "No policy; sensitive data pasted freely",
      2: "Informal verbal reminders only",
      3: "Written policy without technical controls",
      4: "Approved enterprise tools & access scopes",
      5: "Enforced DLP, RBAC & zero-retention contracts",
    },
  },
  {
    id: "sec_approvals",
    pillarKey: "security_governance",
    prompt: "Are autonomous actions bounded by scoped permissions and mandatory human approval gates?",
    scaleLabels: {
      1: "No concept of agent permission boundaries",
      2: "Over-privileged shared API tokens",
      3: "Manual review on ad-hoc scripts",
      4: "Scoped read-only vs gated write actions",
      5: "Least-privilege RBAC, audit logs & QA gates",
    },
  },
  {
    id: "obs_evals",
    pillarKey: "observability_economics",
    prompt: "Can you evaluate AI output accuracy, hallucination rates, and schema compliance before shipping?",
    scaleLabels: {
      1: "No testing; rely on occasional spot checks",
      2: "Manual eyeballing of prompts",
      3: "Basic test cases on primary prompts",
      4: "Automated schema & regression checks",
      5: "Continuous eval suite & QA verification gate",
    },
  },
  {
    id: "obs_cost",
    pillarKey: "observability_economics",
    prompt: "Do you track AI latency, token costs, error rates, and fallback behavior per workflow?",
    scaleLabels: {
      1: "No visibility into usage or failures",
      2: "Monthly invoice surprises only",
      3: "Basic provider dashboard checks",
      4: "Per-workflow cost, latency & retry logging",
      5: "Full telemetry, cost ceilings & auto-fallback",
    },
  },
];

export type ReadinessBand =
  | "Not Ready"
  | "Experimental"
  | "Pilot-Ready"
  | "Production-Ready"
  | "AI-Native";

export const RunAIReadinessInputSchema = z.object({
  organizationId: z.string().min(1),
  answers: z.record(z.string(), z.number().int().min(1).max(5)),
  coreSystems: z.string().trim().max(400).optional().default(""),
  targetWorkflows: z.string().trim().max(600).optional().default(""),
});

export type RunAIReadinessInput = z.infer<typeof RunAIReadinessInputSchema>;

export interface PillarScoreResult {
  pillarKey: AIPillarKey;
  label: string;
  score: number;
  answeredCount: number;
  totalCount: number;
}

export interface GovernanceGap {
  code: string;
  severity: "critical" | "high" | "moderate";
  title: string;
  remediation: string;
}

export interface PilotBlueprint {
  recommendedFirstPilot: string;
  permissionScope: string;
  humanApprovalGate: string;
  day14Milestone: string;
  day45Milestone: string;
}

export interface AIReadinessAssessmentRecord {
  id: string;
  organizationId: string;
  modelVersion: string;
  overallReadinessScore: number;
  readinessBand: ReadinessBand;
  pillarScores: PillarScoreResult[];
  governanceGaps: GovernanceGap[];
  pilotBlueprint: PilotBlueprint;
  checksum: string;
  createdAt: string;
}
