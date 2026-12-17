import { randomUUID } from "node:crypto";
import { LLMInvoker } from "../agents/llm-provider";
import { recordAuditLog, requireOrgMembership } from "../db/repository";
import { getSqliteDb } from "../db/sqlite-store";
import { runTeamSimulationPipeline } from "./engine";
import {
  ApprovalPolicy,
  SimulateTeamInput,
  TeamDomain,
  TeamSimulationRecord,
} from "./types";

function mapRow(r: Record<string, unknown>): TeamSimulationRecord {
  return {
    id: String(r.id),
    organizationId: String(r.organization_id),
    teamName: String(r.team_name),
    teamDomain: r.team_domain as TeamDomain,
    humanCount: Number(r.human_count),
    agentCount: Number(r.agent_count),
    approvalPolicy: r.approval_policy as ApprovalPolicy,
    modelVersion: String(r.model_version),
    throughputGainPct: Number(r.throughput_gain_pct),
    humanReviewLoadHours: Number(r.human_review_load_hours),
    escalationRiskScore: Number(r.escalation_risk_score),
    coordinationOverheadPct: Number(r.coordination_overhead_pct),
    responsibilityMatrix: JSON.parse(String(r.responsibility_matrix)),
    failureModes: JSON.parse(String(r.failure_modes)),
    operatingRecommendations: JSON.parse(String(r.operating_recommendations)),
    checksum: String(r.checksum),
    createdAt: String(r.created_at),
  };
}

export async function runAndSaveTeamSimulation(params: {
  userId: string;
  input: SimulateTeamInput;
  invoker?: LLMInvoker | null;
}): Promise<TeamSimulationRecord> {
  const { organization, profile } = requireOrgMembership(
    params.userId,
    params.input.organizationId
  );

  const result = await runTeamSimulationPipeline({
    organization,
    profile,
    input: params.input,
    invoker: params.invoker,
  });

  const db = getSqliteDb();
  const id = randomUUID();
  const now = new Date().toISOString();

  db.prepare(
    `insert into team_simulations
      (id, organization_id, created_by, team_name, team_domain, human_count, agent_count, approval_policy, model_version, throughput_gain_pct, human_review_load_hours, escalation_risk_score, coordination_overhead_pct, responsibility_matrix, failure_modes, operating_recommendations, checksum, created_at)
     values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    organization.id,
    params.userId,
    params.input.teamName,
    params.input.teamDomain,
    params.input.humanCount,
    params.input.agentCount,
    params.input.approvalPolicy,
    result.modelVersion,
    result.throughputGainPct,
    result.humanReviewLoadHours,
    result.escalationRiskScore,
    result.coordinationOverheadPct,
    JSON.stringify(result.responsibilityMatrix),
    JSON.stringify(result.failureModes),
    JSON.stringify(result.operatingRecommendations),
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
    action: "team_simulator.executed",
    resourceType: "team_simulation",
    resourceId: id,
    metadata: {
      humans: params.input.humanCount,
      agents: params.input.agentCount,
      throughputGainPct: result.throughputGainPct,
    },
  });

  const row = db
    .prepare(`select * from team_simulations where id = ?`)
    .get(id) as Record<string, unknown>;
  return mapRow(row);
}

export function listTeamSimulationsForOrg(
  userId: string,
  organizationId: string
): TeamSimulationRecord[] {
  requireOrgMembership(userId, organizationId);
  const db = getSqliteDb();
  const rows = db
    .prepare(
      `select * from team_simulations where organization_id = ? order by created_at desc`
    )
    .all(organizationId) as Array<Record<string, unknown>>;
  return rows.map(mapRow);
}
