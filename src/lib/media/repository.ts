import { randomUUID } from "node:crypto";
import { LLMInvoker } from "../agents/llm-provider";
import { recordAuditLog, requireOrgMembership } from "../db/repository";
import { getSqliteDb } from "../db/sqlite-store";
import { extractMediaIntelligence } from "./extractor";
import { CreateMediaBriefInput, MediaBriefRecord, MediaSourceType } from "./types";

function mapBriefRow(r: Record<string, unknown>): MediaBriefRecord {
  return {
    id: String(r.id),
    organizationId: String(r.organization_id),
    sourceType: r.source_type as MediaSourceType,
    title: String(r.title),
    sourceUrl: r.source_url ? String(r.source_url) : null,
    transcriptExcerpt: String(r.transcript_excerpt),
    modelVersion: String(r.model_version),
    executiveSummary: String(r.executive_summary),
    keyIdeas: JSON.parse(String(r.key_ideas)),
    conceptsAndFrameworks: JSON.parse(String(r.concepts_and_frameworks)),
    strategicInsights: JSON.parse(String(r.strategic_insights)),
    organizationalImplications: JSON.parse(String(r.organizational_implications)),
    actionableRecommendations: JSON.parse(String(r.actionable_recommendations)),
    structuredKnowledge: JSON.parse(String(r.structured_knowledge)),
    checksum: String(r.checksum),
    createdAt: String(r.created_at),
  };
}

export async function analyzeAndStoreMediaBrief(params: {
  userId: string;
  input: CreateMediaBriefInput;
  invoker?: LLMInvoker | null;
}): Promise<MediaBriefRecord> {
  const { organization, profile } = requireOrgMembership(
    params.userId,
    params.input.organizationId
  );

  const result = await extractMediaIntelligence({
    input: params.input,
    organization,
    profile,
    invoker: params.invoker,
  });

  const db = getSqliteDb();
  const id = randomUUID();
  const now = new Date().toISOString();
  const excerpt = params.input.transcriptOrNotes.slice(0, 500);

  db.prepare(
    `insert into intelligence_media_briefs
      (id, organization_id, created_by, source_type, title, source_url, authorized_rights_confirmed, transcript_excerpt, model_version, executive_summary, key_ideas, concepts_and_frameworks, strategic_insights, organizational_implications, actionable_recommendations, structured_knowledge, checksum, created_at)
     values (?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    organization.id,
    params.userId,
    params.input.sourceType,
    params.input.title,
    params.input.sourceUrl ? params.input.sourceUrl : null,
    excerpt,
    result.modelVersion,
    result.extraction.executiveSummary,
    JSON.stringify(result.extraction.keyIdeas),
    JSON.stringify(result.extraction.conceptsAndFrameworks),
    JSON.stringify(result.extraction.strategicInsights),
    JSON.stringify(result.extraction.organizationalImplications),
    JSON.stringify(result.extraction.actionableRecommendations),
    JSON.stringify(result.extraction.structuredKnowledge),
    result.checksum,
    now
  );

  db.prepare(
    `insert into agent_runs (id, assessment_id, organization_id, agent_name, model_name, prompt_version, status, input_tokens, output_tokens, cost_usd, latency_ms, error_message, created_at)
     values (?, null, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    randomUUID(),
    organization.id,
    result.telemetry.agentName,
    result.telemetry.modelName,
    result.telemetry.promptVersion,
    result.telemetry.status,
    result.telemetry.inputTokens,
    result.telemetry.outputTokens,
    result.telemetry.costUsd,
    result.telemetry.latencyMs,
    result.telemetry.errorMessage,
    now
  );

  recordAuditLog({
    organizationId: organization.id,
    actorUserId: params.userId,
    action: "media_intelligence.extracted",
    resourceType: "intelligence_media_brief",
    resourceId: id,
    metadata: { sourceType: params.input.sourceType, checksum: result.checksum },
  });

  return getMediaBriefForUser(params.userId, id)!;
}

export function listMediaBriefsForOrg(
  userId: string,
  organizationId: string
): MediaBriefRecord[] {
  requireOrgMembership(userId, organizationId);
  const db = getSqliteDb();
  const rows = db
    .prepare(
      `select * from intelligence_media_briefs where organization_id = ? order by created_at desc`
    )
    .all(organizationId) as Array<Record<string, unknown>>;
  return rows.map(mapBriefRow);
}

export function getMediaBriefForUser(
  userId: string,
  briefId: string
): MediaBriefRecord | null {
  const db = getSqliteDb();
  const row = db
    .prepare(
      `select b.*
       from intelligence_media_briefs b
       inner join organization_members m on m.organization_id = b.organization_id
       where b.id = ? and m.user_id = ?`
    )
    .get(briefId, userId) as Record<string, unknown> | undefined;

  return row ? mapBriefRow(row) : null;
}
