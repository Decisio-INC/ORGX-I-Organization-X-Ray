import assert from "node:assert/strict";
import test from "node:test";
import { LLMInvoker } from "../src/lib/agents/llm-provider";
import { createOrganizationWithProfile, registerUser } from "../src/lib/db/repository";
import { getSqliteDb, resetSqliteForTests } from "../src/lib/db/sqlite-store";
import { computeDeterministicRoi } from "../src/lib/roi-calculator/engine";
import {
  calculateAndSaveRoi,
  listRoiAnalysesForOrg,
} from "../src/lib/roi-calculator/repository";

test("deterministic ROI engine computes sensitivity scenarios and flags negative ROI / high risk", () => {
  const positive = computeDeterministicRoi({
    organizationId: "org-1",
    workflowName: "Weekly Reporting",
    runsPerWeek: 120,
    manualMinutesPerRun: 18,
    fullyLoadedHourlyRateUsd: 75,
    automationCaptureRatePct: 70,
    humanReviewMinutesPerRun: 3,
    implementationCostUsd: 6000,
    monthlyToolAndLlmCostUsd: 250,
    monthlyMaintenanceHours: 4,
    riskLevel: "medium",
  });

  assert.equal(positive.scenarios.length, 3);
  assert.ok(positive.annualNetBenefitUsd > 0);
  assert.ok(positive.roiPct > 0);
  assert.ok(positive.paybackMonths !== null && positive.paybackMonths < 12);
  assert.ok(
    positive.scenarios[0].annualNetBenefitUsd <=
      positive.scenarios[1].annualNetBenefitUsd &&
      positive.scenarios[1].annualNetBenefitUsd <=
        positive.scenarios[2].annualNetBenefitUsd
  );

  const negative = computeDeterministicRoi({
    organizationId: "org-1",
    workflowName: "Low Volume Expensive Build",
    runsPerWeek: 5,
    manualMinutesPerRun: 10,
    fullyLoadedHourlyRateUsd: 50,
    automationCaptureRatePct: 50,
    humanReviewMinutesPerRun: 4,
    implementationCostUsd: 40000,
    monthlyToolAndLlmCostUsd: 500,
    monthlyMaintenanceHours: 5,
    riskLevel: "high",
  });

  assert.ok(negative.annualNetBenefitUsd < 0);
  assert.ok(negative.defaultRisks.some((r) => r.includes("Negative Year-1 Net ROI")));
  assert.ok(negative.defaultRisks.some((r) => r.includes("High operational/governance risk")));
});

test("ROI calculator preserves deterministic figures with LLM advisor, enforces isolation, and logs telemetry", async () => {
  process.env.ORGX_SQLITE_PATH = ":memory:";
  resetSqliteForTests();

  const alice = registerUser({
    email: "roi-alice@orgx.test",
    fullName: "Alice ROI",
    password: "Password123!",
  });
  const bob = registerUser({
    email: "roi-bob@orgx.test",
    fullName: "Bob ROI",
    password: "Password123!",
  });

  const { organization } = createOrganizationWithProfile(alice.id, {
    organizationName: "ROICorp",
    industry: "SaaS",
    headcountBand: "26-75",
    growthStage: "series-a",
    operatingModelType: "product-squads",
    primaryGeography: "International",
    primaryChallenge: "Prioritizing highest-ROI automation candidates.",
  });

  const mockInvoker: LLMInvoker = async () => ({
    modelName: "roi-advisor-llm",
    inputTokens: 210,
    outputTokens: 140,
    costUsd: 0.000315,
    latencyMs: 25,
    content: JSON.stringify({
      risksAndControls: [
        "Run in shadow mode for 14 days to verify actual capture rate vs 70% assumption.",
        "Cap monthly LLM token budget with strict fallback to manual queue.",
      ],
    }),
  });

  const saved = await calculateAndSaveRoi({
    userId: alice.id,
    invoker: mockInvoker,
    input: {
      organizationId: organization.id,
      workflowName: "Support Ticket Triage",
      runsPerWeek: 200,
      manualMinutesPerRun: 12,
      fullyLoadedHourlyRateUsd: 60,
      automationCaptureRatePct: 75,
      humanReviewMinutesPerRun: 2,
      implementationCostUsd: 5000,
      monthlyToolAndLlmCostUsd: 300,
      monthlyMaintenanceHours: 3,
      riskLevel: "low",
    },
  });

  assert.equal(saved.modelVersion, "roi-advisor-llm");
  assert.ok(saved.annualNetBenefitUsd > 0);
  assert.equal(listRoiAnalysesForOrg(alice.id, organization.id).length, 1);

  assert.throws(
    () => listRoiAnalysesForOrg(bob.id, organization.id),
    /FORBIDDEN_OR_NOT_FOUND/
  );

  const db = getSqliteDb();
  const run = db
    .prepare(`select agent_name, cost_usd from agent_runs where organization_id = ?`)
    .get(organization.id) as { agent_name: string; cost_usd: number };
  assert.equal(run.agent_name, "RoiCalculatorAdvisorAgent");
  assert.ok(run.cost_usd > 0);
});
