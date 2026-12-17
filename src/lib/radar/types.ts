import { z } from "zod";
import { EpistemicStatus } from "../domain/types";

export const RADAR_CATEGORIES = [
  "organizational_innovation",
  "ai_native_orgs",
  "agentic_business_models",
  "management_practices",
  "human_agent_collaboration",
  "automation_developments",
  "organizational_research",
  "emerging_work_models",
  "strategic_foresight",
] as const;

export type RadarCategory = (typeof RADAR_CATEGORIES)[number];

export const RADAR_CATEGORY_LABELS: Record<RadarCategory, string> = {
  organizational_innovation: "Organizational Innovation",
  ai_native_orgs: "AI-Native Organizations",
  agentic_business_models: "Agentic Business Models",
  management_practices: "New Management Practices",
  human_agent_collaboration: "Human-Agent Collaboration",
  automation_developments: "Automation Developments",
  organizational_research: "Organizational Research",
  emerging_work_models: "Emerging Work Models",
  strategic_foresight: "Strategic Foresight",
};

export const CreateRadarSignalSchema = z.object({
  category: z.enum(RADAR_CATEGORIES),
  title: z.string().trim().min(5).max(180),
  sourceLabel: z.string().trim().min(2).max(120),
  sourceUrl: z.string().url().optional().nullable(),
  epistemicStatus: z.enum(["fact", "inference", "hypothesis"]).default("inference"),
  signalSummary: z.string().trim().min(15).max(1200),
  leaderImplications: z.string().trim().min(15).max(1200),
  relevanceScore: z.number().int().min(1).max(100).default(75),
});

export type CreateRadarSignalInput = z.infer<typeof CreateRadarSignalSchema>;

export interface RadarSignalRecord {
  id: string;
  category: RadarCategory;
  title: string;
  sourceLabel: string;
  sourceUrl: string | null;
  epistemicStatus: EpistemicStatus;
  signalSummary: string;
  leaderImplications: string;
  relevanceScore: number;
  publishedAt: string;
}

export const RadarBriefingSynthesisSchema = z.object({
  title: z.string().trim().min(6).max(180),
  executiveSynthesis: z.string().trim().min(20).max(1600),
  strategicImplications: z
    .array(
      z.object({
        theme: z.string().trim().min(3).max(120),
        implication: z.string().trim().min(10).max(500),
        epistemicStatus: z.enum(["fact", "inference", "hypothesis"]),
        signalIds: z.array(z.string().min(1)).min(1),
      })
    )
    .min(2)
    .max(5),
  recommendedExperiments: z
    .array(
      z.object({
        title: z.string().trim().min(4).max(140),
        horizon: z.enum(["14_day", "30_day", "60_day"]),
        expectedOutcome: z.string().trim().min(8).max(400),
      })
    )
    .min(2)
    .max(4),
});

export interface RadarBriefingRecord {
  id: string;
  organizationId: string;
  title: string;
  focusCategory: RadarCategory | null;
  modelVersion: string;
  executiveSynthesis: string;
  strategicImplications: Array<{
    theme: string;
    implication: string;
    epistemicStatus: EpistemicStatus;
    signalIds: string[];
  }>;
  recommendedExperiments: Array<{
    title: string;
    horizon: "14_day" | "30_day" | "60_day";
    expectedOutcome: string;
  }>;
  signalIds: string[];
  createdAt: string;
}
