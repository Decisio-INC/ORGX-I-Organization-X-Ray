import { z } from "zod";
import { DIMENSION_KEYS } from "../domain/types";

export const AgentFindingSchema = z.object({
  dimensionKey: z.enum(DIMENSION_KEYS),
  epistemicStatus: z.enum(["fact", "inference", "hypothesis"]),
  severity: z.enum(["critical", "high", "moderate", "positive"]),
  title: z.string().trim().min(4).max(160),
  summary: z.string().trim().min(10).max(900),
  evidenceIds: z.array(z.string().min(1)).max(12),
  confidence: z.number().min(0).max(100),
});

export const AgentRecommendationSchema = z.object({
  dimensionKey: z.enum(DIMENSION_KEYS),
  priority: z.enum(["P0", "P1", "P2"]),
  complexity: z.enum(["low", "medium", "high"]),
  title: z.string().trim().min(4).max(160),
  whatIsHappening: z.string().trim().min(8).max(600),
  whyItMatters: z.string().trim().min(8).max(600),
  expectedBenefit: z.string().trim().min(8).max(600),
  suggestedNextAction: z.string().trim().min(8).max(600),
  risksAndDependencies: z.string().trim().min(4).max(600),
  evidenceIds: z.array(z.string().min(1)).max(12),
});

export const SpecialistAnalysisOutputSchema = z.object({
  findings: z.array(AgentFindingSchema).min(1).max(6),
  recommendations: z.array(AgentRecommendationSchema).max(4),
});

export type SpecialistAnalysisOutput = z.infer<
  typeof SpecialistAnalysisOutputSchema
>;

export const AutomationOpportunitySchema = z.object({
  workflowName: z.string().trim().min(3).max(140),
  agentPattern: z.string().trim().min(3).max(160),
  suitabilityScore: z.number().min(0).max(100),
  implementationComplexity: z.enum(["low", "medium", "high"]),
  estimatedHoursSavedWeekly: z.number().min(0).max(500),
  assumptions: z.string().trim().min(8).max(500),
  governanceRisks: z.string().trim().min(8).max(500),
  evidenceIds: z.array(z.string().min(1)).max(10),
});

export const AIOpportunityOutputSchema = z.object({
  findings: z.array(AgentFindingSchema).min(1).max(4),
  opportunities: z.array(AutomationOpportunitySchema).min(1).max(6),
  recommendations: z.array(AgentRecommendationSchema).max(3),
});

export type AIOpportunityOutput = z.infer<typeof AIOpportunityOutputSchema>;

export const OrgDesignerOutputSchema = z.object({
  executiveSummary: z.string().trim().min(20).max(1500),
  targetOperatingModel: z.object({
    currentPattern: z.string().trim().min(3).max(120),
    recommendedPattern: z.string().trim().min(3).max(160),
    structuralShifts: z.array(z.string().trim().min(6).max(300)).min(2).max(5),
    humanAgentBoundaries: z
      .array(z.string().trim().min(6).max(300))
      .min(2)
      .max(5),
  }),
  transformationRoadmap: z
    .array(
      z.object({
        horizon: z.enum(["30_day", "60_day", "90_day"]),
        objective: z.string().trim().min(8).max(260),
        initiatives: z.array(z.string().trim().min(6).max(260)).min(2).max(4),
        successMetrics: z
          .array(z.string().trim().min(4).max(200))
          .min(1)
          .max(3),
      })
    )
    .length(3),
});

export type OrgDesignerOutput = z.infer<typeof OrgDesignerOutputSchema>;

const PROHIBITED_INDIVIDUAL_PATTERNS = [
  /\bfire\s+(?:employee|john|jane|him|her)\b/i,
  /\bindividual\s+performance\s+ranking\b/i,
  /\bstack\s+rank\b/i,
  /\bterminate\s+employee\b/i,
];

export function containsProhibitedIndividualJudgment(text: string): boolean {
  return PROHIBITED_INDIVIDUAL_PATTERNS.some((re) => re.test(text));
}
