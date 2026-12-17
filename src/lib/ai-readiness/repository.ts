import { randomUUID } from "node:crypto";
import { LLMInvoker } from "../agents/llm-provider";
import { recordAuditLog, requireOrgMembership } from "../db/repository";
import { getSqliteDb } from "../db/sqlite-store";
import { runAIReadinessPipeline } from "./engine";
import {
  AIReadinessAssessmentRecord,
  ReadinessBand,
  RunAIReadinessInput,
} from "./types";

function mapRow(r: Record<string, unknown>): AIReadinessAssessmentRecord {
  return {
    id: String(r.id),
    organizationId: String(r.organization_id),
    modelVersion: String(r.model_version),
    overallReadinessScore: Number(r.overall_readiness_score),
    readinessBand: r.readiness_band as ReadinessBand,
    pillarScores: JSON.parse(String(r.pillar_scores)),
    governanceGaps: JSON.parse(String(r.governance_gaps)),
    pilotBlueprint: JSON.parse(String(r.pilot_blueprint)),
    checksum: String(r.checksum),
    createdAt: String(r.created_at),
  };
}

export async function runAndSaveAIReadiness(params: {
  userId: string;
  input: RunAIReadinessInput;
  invoker?: LLMInvoker | null;
}): Promise<AIReadinessAssessmentRecord> {
  const { organization, profile } = requireOrgMembership(
    params.userId,
    params.input.organizationId
  );

  const result = await runAIReadinessPipeline({
    organization,
    profile,
    input: params.input,
    invoker: params.invoker,
  });

  const db = getSqliteDb();
  const id = randomUUID();
  const now = new Date().toISOString();

  db.prepare(
    `insert into ai_readiness_assessments
      (id, organization_id, created_by, model_version, overall_readiness_score, readiness_band, pillar_scores, governance_gaps, pilot_blueprint, checksum, created_at)
     values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    organization.id,
    params.userId,
    result.modelVersion,
    result.overallReadinessScore,
    result.readinessBand,
    JSON.stringify(result.pillarScores),
    JSON.stringify(result.governanceGaps),
    JSON.stringify(result.pilotBlueprint),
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
    action: "ai_readiness.completed",
    resourceType: "ai_readiness_assessment",
    resourceId: id,
    metadata: {
      overallReadinessScore: result.overallReadinessScore,
      readinessBand: result.readinessBand,
      gapCount: result.governanceGaps.length,
    },
  });

  const row = db
    .prepare(`select * from ai_readiness_assessments where id = ?`)
    .get(id) as Record<string, unknown>;
  return mapRow(row);
}

export function listAIReadinessForOrg(
  userId: string,
  organizationId: string
): AIReadinessAssessmentRecord[] {
  requireOrgMembership(userId, organizationId);
  const db = getSqliteDb();
  const rows = db
    .prepare(
      `select * from ai_readiness_assessments where organization_id = ? order by created_at desc`
    )
    .all(organizationId) as Array<Record<string, unknown>>;
  return rows.map(mapRow);
}
