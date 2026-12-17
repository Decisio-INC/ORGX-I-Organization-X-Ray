import { randomUUID } from "node:crypto";
import { LLMInvoker } from "../agents/llm-provider";
import { recordAuditLog, requireOrgMembership } from "../db/repository";
import { getSqliteDb } from "../db/sqlite-store";
import { runRoiAnalysisPipeline } from "./engine";
import { CalculateRoiInput, RoiAnalysisRecord } from "./types";

function mapRow(r: Record<string, unknown>): RoiAnalysisRecord {
  return {
    id: String(r.id),
    organizationId: String(r.organization_id),
    workflowName: String(r.workflow_name),
    modelVersion: String(r.model_version),
    annualGrossSavingsUsd: Number(r.annual_gross_savings_usd),
    annualTotalCostUsd: Number(r.annual_total_cost_usd),
    annualNetBenefitUsd: Number(r.annual_net_benefit_usd),
    roiPct: Number(r.roi_pct),
    paybackMonths: r.payback_months != null ? Number(r.payback_months) : null,
    hoursReclaimedYearly: Number(r.hours_reclaimed_yearly),
    scenarios: JSON.parse(String(r.scenarios)),
    explicitAssumptions: JSON.parse(String(r.explicit_assumptions)),
    risksAndControls: JSON.parse(String(r.risks_and_controls)),
    checksum: String(r.checksum),
    createdAt: String(r.created_at),
  };
}

export async function calculateAndSaveRoi(params: {
  userId: string;
  input: CalculateRoiInput;
  invoker?: LLMInvoker | null;
}): Promise<RoiAnalysisRecord> {
  const { organization, profile } = requireOrgMembership(
    params.userId,
    params.input.organizationId
  );

  const result = await runRoiAnalysisPipeline({
    organization,
    profile,
    input: params.input,
    invoker: params.invoker,
  });

  const db = getSqliteDb();
  const id = randomUUID();
  const now = new Date().toISOString();

  db.prepare(
    `insert into automation_roi_analyses
      (id, organization_id, created_by, workflow_name, model_version, annual_gross_savings_usd, annual_total_cost_usd, annual_net_benefit_usd, roi_pct, payback_months, hours_reclaimed_yearly, scenarios, explicit_assumptions, risks_and_controls, checksum, created_at)
     values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    organization.id,
    params.userId,
    params.input.workflowName,
    result.modelVersion,
    result.annualGrossSavingsUsd,
    result.annualTotalCostUsd,
    result.annualNetBenefitUsd,
    result.roiPct,
    result.paybackMonths,
    result.hoursReclaimedYearly,
    JSON.stringify(result.scenarios),
    JSON.stringify(result.explicitAssumptions),
    JSON.stringify(result.risksAndControls),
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
    action: "roi_calculator.computed",
    resourceType: "automation_roi_analysis",
    resourceId: id,
    metadata: {
      workflowName: params.input.workflowName,
      roiPct: result.roiPct,
      annualNetBenefitUsd: result.annualNetBenefitUsd,
    },
  });

  const row = db
    .prepare(`select * from automation_roi_analyses where id = ?`)
    .get(id) as Record<string, unknown>;
  return mapRow(row);
}

export function listRoiAnalysesForOrg(
  userId: string,
  organizationId: string
): RoiAnalysisRecord[] {
  requireOrgMembership(userId, organizationId);
  const db = getSqliteDb();
  const rows = db
    .prepare(
      `select * from automation_roi_analyses where organization_id = ? order by created_at desc`
    )
    .all(organizationId) as Array<Record<string, unknown>>;
  return rows.map(mapRow);
}
