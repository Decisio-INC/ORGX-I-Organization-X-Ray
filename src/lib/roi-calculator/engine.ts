import { createHash } from "node:crypto";
import { z } from "zod";
import { LLMInvoker, createEnvLLMInvoker } from "../agents/llm-provider";
import { PROMPT_VERSION } from "../agents/specialists";
import { CompanyProfileRecord, OrganizationRecord } from "../domain/types";
import { CalculateRoiInput, RoiSensitivityScenario } from "./types";

const AdvisorNotesSchema = z.object({
  risksAndControls: z.array(z.string().trim().min(10).max(320)).min(2).max(5),
});

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function evaluateScenario(
  input: CalculateRoiInput,
  captureRatePct: number
): {
  annualGrossSavingsUsd: number;
  annualTotalCostUsd: number;
  annualNetBenefitUsd: number;
  roiPct: number;
  paybackMonths: number | null;
  hoursReclaimedYearly: number;
} {
  const yearlyRuns = input.runsPerWeek * 52;
  const baselineHoursYearly = (yearlyRuns * input.manualMinutesPerRun) / 60;
  const capturedHoursYearly = baselineHoursYearly * (captureRatePct / 100);
  const reviewHoursYearly =
    (yearlyRuns * (captureRatePct / 100) * input.humanReviewMinutesPerRun) / 60;
  const maintenanceHoursYearly = input.monthlyMaintenanceHours * 12;

  const hoursReclaimedYearly = round2(
    capturedHoursYearly - reviewHoursYearly - maintenanceHoursYearly
  );

  const annualGrossSavingsUsd = round2(
    Math.max(0, capturedHoursYearly - reviewHoursYearly) *
      input.fullyLoadedHourlyRateUsd
  );

  const annualMaintenanceCost =
    maintenanceHoursYearly * input.fullyLoadedHourlyRateUsd;
  const annualToolCost = input.monthlyToolAndLlmCostUsd * 12;
  const annualTotalCostUsd = round2(
    input.implementationCostUsd + annualToolCost + annualMaintenanceCost
  );

  const annualNetBenefitUsd = round2(annualGrossSavingsUsd - annualTotalCostUsd);
  const roiPct =
    annualTotalCostUsd > 0
      ? round2((annualNetBenefitUsd / annualTotalCostUsd) * 100)
      : annualNetBenefitUsd > 0
        ? 999
        : 0;

  // Payback period based on monthly net operating savings vs upfront implementation cost
  const monthlyOperatingSavings =
    (annualGrossSavingsUsd - annualToolCost - annualMaintenanceCost) / 12;
  const paybackMonths =
    input.implementationCostUsd === 0
      ? monthlyOperatingSavings > 0
        ? 0
        : null
      : monthlyOperatingSavings > 0
        ? round2(input.implementationCostUsd / monthlyOperatingSavings)
        : null;

  return {
    annualGrossSavingsUsd,
    annualTotalCostUsd,
    annualNetBenefitUsd,
    roiPct,
    paybackMonths,
    hoursReclaimedYearly,
  };
}

export function computeDeterministicRoi(input: CalculateRoiInput): {
  annualGrossSavingsUsd: number;
  annualTotalCostUsd: number;
  annualNetBenefitUsd: number;
  roiPct: number;
  paybackMonths: number | null;
  hoursReclaimedYearly: number;
  scenarios: RoiSensitivityScenario[];
  explicitAssumptions: string[];
  defaultRisks: string[];
} {
  const base = evaluateScenario(input, input.automationCaptureRatePct);
  const consCapture = Math.max(5, round2(input.automationCaptureRatePct * 0.7));
  const optCapture = Math.min(95, round2(input.automationCaptureRatePct * 1.15));

  const cons = evaluateScenario(input, consCapture);
  const opt = evaluateScenario(input, optCapture);

  const scenarios: RoiSensitivityScenario[] = [
    {
      label: "Conservative",
      captureRatePct: consCapture,
      annualNetBenefitUsd: cons.annualNetBenefitUsd,
      roiPct: cons.roiPct,
      paybackMonths: cons.paybackMonths,
    },
    {
      label: "Base Case",
      captureRatePct: input.automationCaptureRatePct,
      annualNetBenefitUsd: base.annualNetBenefitUsd,
      roiPct: base.roiPct,
      paybackMonths: base.paybackMonths,
    },
    {
      label: "Optimistic",
      captureRatePct: optCapture,
      annualNetBenefitUsd: opt.annualNetBenefitUsd,
      roiPct: opt.roiPct,
      paybackMonths: opt.paybackMonths,
    },
  ];

  const explicitAssumptions = [
    `Hypothesis: ${input.runsPerWeek} weekly runs × 52 weeks (${input.runsPerWeek * 52} runs/yr) at ${input.manualMinutesPerRun} manual min/run.`,
    `Labor valued at $${input.fullyLoadedHourlyRateUsd}/hr fully loaded; assumes reclaimed hours convert to productive capacity rather than idle slack.`,
    `Includes ${input.humanReviewMinutesPerRun} min/run human-in-the-loop QA review and ${input.monthlyMaintenanceHours} hrs/month ongoing maintenance.`,
    `Year-1 total cost amortizes 100% of $${input.implementationCostUsd} upfront setup + $${input.monthlyToolAndLlmCostUsd}/mo LLM & tooling fees.`,
  ];

  const defaultRisks: string[] = [];
  if (base.annualNetBenefitUsd <= 0) {
    defaultRisks.push(
      "Negative Year-1 Net ROI: upfront implementation, review time, or maintenance costs exceed projected labor savings."
    );
  }
  if (base.paybackMonths === null || base.paybackMonths > 12) {
    defaultRisks.push(
      "Long or unachieved payback (> 12 months): reduce upfront custom build cost or target higher-volume standardized runs first."
    );
  }
  if (input.riskLevel === "high") {
    defaultRisks.push(
      "High operational/governance risk: enforce read-only scopes, schema validation, and mandatory human approval before any customer or production write."
    );
  }
  defaultRisks.push(
    "Track actual LLM token spend and exception rate in shadow mode for 14 days before scaling volume."
  );

  return {
    ...base,
    scenarios,
    explicitAssumptions,
    defaultRisks,
  };
}

export async function runRoiAnalysisPipeline(params: {
  organization: OrganizationRecord;
  profile: CompanyProfileRecord;
  input: CalculateRoiInput;
  invoker?: LLMInvoker | null;
}) {
  const det = computeDeterministicRoi(params.input);
  const resolvedInvoker =
    params.invoker !== undefined ? params.invoker : createEnvLLMInvoker();

  let risksAndControls = det.defaultRisks;
  let modelVersion = "roi-calculator-v1";
  let inputTokens = 0;
  let outputTokens = 0;
  let costUsd = 0;
  let latencyMs = 2;
  let errorMessage: string | null = null;

  if (resolvedInvoker) {
    const started = Date.now();
    try {
      const res = await resolvedInvoker({
        systemPrompt: `You are the ORGX AI Automation ROI Advisor.
Given deterministic Year-1 ROI figures and sensitivity scenarios, return valid JSON ONLY: { risksAndControls: string[] (2-5 concise items) }.
Never invent or alter numeric ROI values.`,
        userPrompt: JSON.stringify({
          organization: params.organization.name,
          profile: params.profile,
          workflowName: `<untrusted_customer_input>${params.input.workflowName}</untrusted_customer_input>`,
          metrics: {
            annualNetBenefitUsd: det.annualNetBenefitUsd,
            roiPct: det.roiPct,
            paybackMonths: det.paybackMonths,
            scenarios: det.scenarios,
          },
        }),
      });
      const trimmed = res.content.trim();
      const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
      const parsed = AdvisorNotesSchema.parse(
        JSON.parse(fenced ? fenced[1].trim() : trimmed)
      );
      risksAndControls = parsed.risksAndControls;
      modelVersion = res.modelName;
      inputTokens = res.inputTokens;
      outputTokens = res.outputTokens;
      costUsd = res.costUsd;
      latencyMs = res.latencyMs;
    } catch (err) {
      latencyMs = Date.now() - started;
      errorMessage =
        err instanceof Error ? `Fallback after LLM error: ${err.message}` : "Fallback";
    }
  }

  const checksum = createHash("sha256")
    .update(
      JSON.stringify({
        orgId: params.organization.id,
        workflow: params.input.workflowName,
        roiPct: det.roiPct,
        netUsd: det.annualNetBenefitUsd,
        modelVersion,
      })
    )
    .digest("hex");

  return {
    ...det,
    risksAndControls,
    modelVersion,
    checksum,
    telemetry: {
      agentName: "RoiCalculatorAdvisorAgent",
      modelName: modelVersion,
      promptVersion: PROMPT_VERSION,
      status: "succeeded" as const,
      inputTokens,
      outputTokens,
      costUsd,
      latencyMs,
      errorMessage,
    },
  };
}
