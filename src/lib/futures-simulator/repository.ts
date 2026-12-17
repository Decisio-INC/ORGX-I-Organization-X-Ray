import { randomUUID } from "node:crypto";
import { LLMInvoker } from "../agents/llm-provider";
import {
  listAssessmentsForUser,
  recordAuditLog,
  requireOrgMembership,
} from "../db/repository";
import { getSqliteDb } from "../db/sqlite-store";
import { runFuturesSimulationPipeline } from "./engine";
import {
  DisruptionVelocity,
  MacroRegime,
  SimulateFuturesInput,
  StrategicFuturesRecord,
} from "./types";

function mapRow(r: Record<string, unknown>): StrategicFuturesRecord {
  return {
    id: String(r.id),
    organizationId: String(r.organization_id),
    horizonMonths: Number(r.horizon_months),
    macroRegime: r.macro_regime as MacroRegime,
    aiDisruptionVelocity: r.ai_disruption_velocity as DisruptionVelocity,
    targetGrowthPct: Number(r.target_growth_pct),
    modelVersion: String(r.model_version),
    baselineResilienceScore: Number(r.baseline_resilience_score),
    scenarios: JSON.parse(String(r.scenarios)),
    strategicHedges: JSON.parse(String(r.strategic_hedges)),
    checksum: String(r.checksum),
    createdAt: String(r.created_at),
  };
}

export async function runAndSaveFuturesSimulation(params: {
  userId: string;
  input: SimulateFuturesInput;
  invoker?: LLMInvoker | null;
}): Promise<StrategicFuturesRecord> {
  const { organization, profile } = requireOrgMembership(
    params.userId,
    params.input.organizationId
  );

  const assessments = listAssessmentsForUser(params.userId).filter(
    (a) => a.organizationId === organization.id && a.status === "completed"
  );
  const latestAssessment = assessments[0] ?? null;

  const result = await runFuturesSimulationPipeline({
    organization,
    profile,
    latestAssessment,
    input: params.input,
    invoker: params.invoker,
  });

  const db = getSqliteDb();
  const id = randomUUID();
  const now = new Date().toISOString();

  db.prepare(
    `insert into strategic_future_scenarios
      (id, organization_id, created_by, horizon_months, macro_regime, ai_disruption_velocity, target_growth_pct, model_version, baseline_resilience_score, scenarios, strategic_hedges, checksum, created_at)
     values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    organization.id,
    params.userId,
    params.input.horizonMonths,
    params.input.macroRegime,
    params.input.aiDisruptionVelocity,
    params.input.targetGrowthPct,
    result.modelVersion,
    result.baselineResilienceScore,
    JSON.stringify(result.scenarios),
    JSON.stringify(result.strategicHedges),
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
    action: "futures_simulator.executed",
    resourceType: "strategic_future_scenario",
    resourceId: id,
    metadata: {
      horizonMonths: params.input.horizonMonths,
      baselineResilienceScore: result.baselineResilienceScore,
    },
  });

  const row = db
    .prepare(`select * from strategic_future_scenarios where id = ?`)
    .get(id) as Record<string, unknown>;
  return mapRow(row);
}

export function listFuturesSimulationsForOrg(
  userId: string,
  organizationId: string
): StrategicFuturesRecord[] {
  requireOrgMembership(userId, organizationId);
  const db = getSqliteDb();
  const rows = db
    .prepare(
      `select * from strategic_future_scenarios where organization_id = ? order by created_at desc`
    )
    .all(organizationId) as Array<Record<string, unknown>>;
  return rows.map(mapRow);
}
