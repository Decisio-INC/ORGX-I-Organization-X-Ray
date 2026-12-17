import { z } from "zod";
import { HEADCOUNT_BANDS } from "../domain/types";

export const ORG_DESIGN_GOALS = [
  "reduce_founder_bottlenecks",
  "scale_without_layers",
  "human_agent_transition",
  "accelerate_cross_functional_flow",
  "post_crisis_realignment",
] as const;

export type OrgDesignGoal = (typeof ORG_DESIGN_GOALS)[number];

export const ORG_DESIGN_GOAL_LABELS: Record<OrgDesignGoal, string> = {
  reduce_founder_bottlenecks: "Eliminate Founder Bottlenecks",
  scale_without_layers: "Scale Without Adding Management Layers",
  human_agent_transition: "Transition to Human-Agent Operating Model",
  accelerate_cross_functional_flow: "Accelerate Cross-Functional Flow",
  post_crisis_realignment: "Post-Crisis Structural Realignment",
};

export const AUTOMATION_AMBITIONS = [
  "conservative",
  "balanced",
  "ai_native",
] as const;

export type AutomationAmbition = (typeof AUTOMATION_AMBITIONS)[number];

export const CreateOrgDesignInputSchema = z.object({
  organizationId: z.string().min(1),
  designGoal: z.enum(ORG_DESIGN_GOALS),
  targetHeadcountBand: z.enum(HEADCOUNT_BANDS),
  automationAmbition: z.enum(AUTOMATION_AMBITIONS),
  constraints: z.string().trim().max(500).optional().default(""),
});

export type CreateOrgDesignInput = z.infer<typeof CreateOrgDesignInputSchema>;

export const OrgUnitSchema = z.object({
  unitName: z.string().trim().min(2).max(100),
  mission: z.string().trim().min(8).max(260),
  humanRoles: z.array(z.string().trim().min(2).max(80)).min(1).max(6),
  agentCopilots: z.array(z.string().trim().min(2).max(100)).min(1).max(4),
  decisionRights: z.string().trim().min(6).max(240),
});

export const OrgDesignOptionSchema = z.object({
  name: z.string().trim().min(4).max(120),
  archetype: z.string().trim().min(4).max(100),
  summary: z.string().trim().min(12).max(450),
  coordinationTaxChange: z.string().trim().min(4).max(160),
  squadTopology: z.array(OrgUnitSchema).min(2).max(5),
  pros: z.array(z.string().trim().min(5).max(200)).min(2).max(4),
  tradeOffs: z.array(z.string().trim().min(5).max(200)).min(2).max(4),
  migrationSteps: z.array(z.string().trim().min(5).max(220)).min(2).max(4),
});

export const OrgDesignBlueprintOutputSchema = z.object({
  recommendedOptionIndex: z.number().int().min(0).max(2),
  executiveRationale: z.string().trim().min(20).max(1000),
  options: z.array(OrgDesignOptionSchema).length(3),
  transitionGuardrails: z.array(z.string().trim().min(6).max(240)).min(2).max(5),
});

export type OrgDesignBlueprintOutput = z.infer<
  typeof OrgDesignBlueprintOutputSchema
>;

export interface OrgDesignBlueprintRecord extends OrgDesignBlueprintOutput {
  id: string;
  organizationId: string;
  designGoal: OrgDesignGoal;
  targetHeadcountBand: string;
  automationAmbition: AutomationAmbition;
  modelVersion: string;
  checksum: string;
  createdAt: string;
}
