import { randomUUID } from "node:crypto";
import { LLMInvoker } from "../agents/llm-provider";
import {
  listAssessmentsForUser,
  recordAuditLog,
  requireOrgMembership,
} from "../db/repository";
import { getSqliteDb } from "../db/sqlite-store";
import { generateOrgDesignBlueprint } from "./generator";
import {
  AutomationAmbition,
  CreateOrgDesignInput,
  OrgDesignBlueprintRecord,
  OrgDesignGoal,
} from "./types";

function mapRow(r: Record<string, unknown>): OrgDesignBlueprintRecord {
  return {
    id: String(r.id),
    organizationId: String(r.organization_id),
    designGoal: r.design_goal as OrgDesignGoal,
    targetHeadcountBand: String(r.target_headcount_band),
    automationAmbition: r.automation_ambition as AutomationAmbition,
    modelVersion: String(r.model_version),
    recommendedOptionIndex: Number(r.recommended_option_index),
    executiveRationale: String(r.executive_rationale),
    options: JSON.parse(String(r.options)),
    transitionGuardrails: JSON.parse(String(r.transition_guardrails)),
    checksum: String(r.checksum),
    createdAt: String(r.created_at),
  };
}

export async function generateAndStoreOrgDesign(params: {
  userId: string;
  input: CreateOrgDesignInput;
  invoker?: LLMInvoker | null;
}): Promise<OrgDesignBlueprintRecord> {
  const { organization, profile } = requireOrgMembership(
    params.userId,
    params.input.organizationId
  );

  const assessments = listAssessmentsForUser(params.userId).filter(
    (a) => a.organizationId === organization.id && a.status === "completed"
  );
  const latestAssessment = assessments[0] ?? null;

  const result = await generateOrgDesignBlueprint({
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
    `insert into org_design_blueprints
      (id, organization_id, created_by, design_goal, target_headcount_band, automation_ambition, model_version, recommended_option_index, executive_rationale, options, transition_guardrails, checksum, created_at)
     values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    organization.id,
    params.userId,
    params.input.designGoal,
    params.input.targetHeadcountBand,
    params.input.automationAmbition,
    result.modelVersion,
    result.blueprint.recommendedOptionIndex,
    result.blueprint.executiveRationale,
    JSON.stringify(result.blueprint.options),
    JSON.stringify(result.blueprint.transitionGuardrails),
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
    action: "org_designer.generated",
    resourceType: "org_design_blueprint",
    resourceId: id,
    metadata: {
      designGoal: params.input.designGoal,
      automationAmbition: params.input.automationAmbition,
    },
  });

  const row = db
    .prepare(`select * from org_design_blueprints where id = ?`)
    .get(id) as Record<string, unknown>;
  return mapRow(row);
}

export function listOrgDesignsForOrg(
  userId: string,
  organizationId: string
): OrgDesignBlueprintRecord[] {
  requireOrgMembership(userId, organizationId);
  const db = getSqliteDb();
  const rows = db
    .prepare(
      `select * from org_design_blueprints where organization_id = ? order by created_at desc`
    )
    .all(organizationId) as Array<Record<string, unknown>>;
  return rows.map(mapRow);
}
