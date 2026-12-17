import { z } from "zod";

export const MEDIA_SOURCE_TYPES = [
  "video",
  "podcast",
  "webinar",
  "transcript",
  "authorized_url",
] as const;

export type MediaSourceType = (typeof MEDIA_SOURCE_TYPES)[number];

export const CreateMediaBriefInputSchema = z.object({
  organizationId: z.string().min(1),
  sourceType: z.enum(MEDIA_SOURCE_TYPES),
  title: z.string().trim().min(3).max(180),
  sourceUrl: z.string().url().optional().nullable().or(z.literal("")),
  transcriptOrNotes: z.string().trim().min(30).max(40000),
  authorizedRightsConfirmed: z.literal(true),
});

export type CreateMediaBriefInput = z.infer<typeof CreateMediaBriefInputSchema>;

export const MediaExtractionOutputSchema = z.object({
  executiveSummary: z.string().trim().min(20).max(1600),
  keyIdeas: z.array(z.string().trim().min(6).max(400)).min(2).max(8),
  conceptsAndFrameworks: z
    .array(
      z.object({
        name: z.string().trim().min(2).max(120),
        explanation: z.string().trim().min(8).max(400),
      })
    )
    .min(1)
    .max(6),
  strategicInsights: z.array(z.string().trim().min(8).max(400)).min(2).max(6),
  organizationalImplications: z
    .array(z.string().trim().min(8).max(400))
    .min(2)
    .max(6),
  actionableRecommendations: z
    .array(
      z.object({
        priority: z.enum(["P0", "P1", "P2"]),
        action: z.string().trim().min(8).max(400),
        ownerRole: z.string().trim().min(2).max(80),
      })
    )
    .min(2)
    .max(6),
  structuredKnowledge: z.object({
    topics: z.array(z.string().trim().min(2).max(80)).min(2).max(10),
    entitiesMentioned: z.array(z.string().trim().min(2).max(80)).max(10),
    openQuestions: z.array(z.string().trim().min(6).max(300)).min(1).max(5),
  }),
});

export type MediaExtractionOutput = z.infer<typeof MediaExtractionOutputSchema>;

export interface MediaBriefRecord extends MediaExtractionOutput {
  id: string;
  organizationId: string;
  sourceType: MediaSourceType;
  title: string;
  sourceUrl: string | null;
  transcriptExcerpt: string;
  modelVersion: string;
  checksum: string;
  createdAt: string;
}
