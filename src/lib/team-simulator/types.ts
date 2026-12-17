import { z } from "zod";

export const TEAM_DOMAINS = [
  "product_engineering",
  "customer_operations",
  "gtm_revenue",
  "finance_ops",
  "executive_chief_of_staff",
] as const;

export type TeamDomain = (typeof TEAM_DOMAINS)[number];

export const TEAM_DOMAIN_LABELS: Record<TeamDomain, string> = {
  product_engineering: "Product & Engineering Pod",
  customer_operations: "Customer Operations & Support",
  gtm_revenue: "GTM & Revenue Operations",
  finance_ops: "Finance, Legal & Back-Office Ops",
  executive_chief_of_staff: "Executive / Chief of Staff Core",
};

export const APPROVAL_POLICIES = [
  "every_output_human_approved",
  "exception_based_gates",
  "autonomous_read_only_only",
] as const;

export type ApprovalPolicy = (typeof APPROVAL_POLICIES)[number];

export const APPROVAL_POLICY_LABELS: Record<ApprovalPolicy, string> = {
  every_output_human_approved: "Human approves every agent output",
  exception_based_gates: "Human approves exceptions & high-risk writes",
  autonomous_read_only_only: "Agents strictly read-only synthesis & drafts",
};

export const SimulateTeamInputSchema = z.object({
  organizationId: z.string().min(1),
  teamName: z.string().trim().min(2).max(120),
  teamDomain: z.enum(TEAM_DOMAINS),
  humanCount: z.number().int().min(1).max(50),
  agentCount: z.number().int().min(0).max(20),
  approvalPolicy: z.enum(APPROVAL_POLICIES),
  weeklyTaskVolume: z.number().int().min(10).max(5000),
  exceptionRatePct: z.number().min(1).max(60),
  workflowComplexity: z.enum(["low", "medium", "high"]),
});

export type SimulateTeamInput = z.infer<typeof SimulateTeamInputSchema>;

export interface ResponsibilityRow {
  workflowStage: string;
  humanOwner: string;
  agentRole: string;
  approvalRule: string;
}

export interface SimulationFailureMode {
  code: string;
  severity: "critical" | "high" | "moderate";
  title: string;
  description: string;
}

export interface TeamSimulationRecord {
  id: string;
  organizationId: string;
  teamName: string;
  teamDomain: TeamDomain;
  humanCount: number;
  agentCount: number;
  approvalPolicy: ApprovalPolicy;
  modelVersion: string;
  throughputGainPct: number;
  humanReviewLoadHours: number;
  escalationRiskScore: number;
  coordinationOverheadPct: number;
  responsibilityMatrix: ResponsibilityRow[];
  failureModes: SimulationFailureMode[];
  operatingRecommendations: string[];
  checksum: string;
  createdAt: string;
}
