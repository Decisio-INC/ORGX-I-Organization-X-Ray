import assert from "node:assert/strict";
import test from "node:test";
import { LLMInvoker } from "../src/lib/agents/llm-provider";
import { createOrganizationWithProfile, registerUser } from "../src/lib/db/repository";
import { getSqliteDb, resetSqliteForTests } from "../src/lib/db/sqlite-store";
import { computeDeterministicStrategicFutures } from "../src/lib/futures-simulator/engine";
import {
  listFuturesSimulationsForOrg,
  runAndSaveFuturesSimulation,
} from "../src/lib/futures-simulator/repository";
import { CompanyProfileRecord } from "../src/lib/domain/types";

const SAMPLE_PROFILE: CompanyProfileRecord = {
  id: "p-fut",
  organizationId: "org-fut",
  industry: "SaaS",
  headcountBand: "26-75",
  growthStage: "series-a",
  operatingModelType: "founder-hub",
  primaryGeography: "International",
  foundedYear: 2023,
  primaryChallenge: "Scaling without bottlenecks.",
  updatedAt: "2026-12-17T10:00:00.000Z",
};

test("strategic futures engine models 4 scenarios and applies regime/AI stress deterministically", () => {
  const res = computeDeterministicStrategicFutures({
    profile: SAMPLE_PROFILE,
    latestAssessment: null,
    input: {
      organizationId: "org-fut",
      horizonMonths: 24,
      macroRegime: "contraction",
      aiDisruptionVelocity: "exponential",
      targetGrowthPct: 120,
      strategicThesis: "Maintain growth while transitioning to modular pods.",
    },
  });

  assert.equal(res.scenarios.length, 4);
  assert.ok(res.baselineResilienceScore > 0 && res.baselineResilienceScore <= 100);
  assert.ok(res.scenarios.every((s) => s.earlyWarningSignals.length >= 2));
  assert.ok(res.defaultHedges.length >= 3);
});

test("futures simulator supports custom LLM foresight agent, enforces isolation, and logs telemetry", async () => {
  process.env.ORGX_SQLITE_PATH = ":memory:";
  resetSqliteForTests();

  const alice = registerUser({
    email: "fut-alice@orgx.test",
    fullName: "Alice Futures",
    password: "Password123!",
  });
  const bob = registerUser({
    email: "fut-bob@orgx.test",
    fullName: "Bob Futures",
    password: "Password123!",
  });

  const { organization } = createOrganizationWithProfile(alice.id, {
    organizationName: "FutureProof Corp",
    industry: "AI Infrastructure",
    headcountBand: "26-75",
    growthStage: "series-a",
    operatingModelType: "founder-hub",
    primaryGeography: "Global",
    primaryChallenge: "Prepare operating model for rapid AI disruption.",
  });

  const mockInvoker: LLMInvoker = async () => ({
    modelName: "futures-foresight-llm",
    inputTokens: 310,
    outputTokens: 195,
    costUsd: 0.000448,
    latencyMs: 38,
    content: JSON.stringify({
      strategicHedges: [
        "Decouple reversible Type-2 decisions before crossing 50 headcount.",
        "Standardize core APIs so operational agents can absorb 2x support volume.",
      ],
    }),
  });

  const saved = await runAndSaveFuturesSimulation({
    userId: alice.id,
    invoker: mockInvoker,
    input: {
      organizationId: organization.id,
      horizonMonths: 24,
      macroRegime: "volatile_transition",
      aiDisruptionVelocity: "exponential",
      targetGrowthPct: 100,
      strategicThesis: "Double revenue with a lean human-agent operating core.",
    },
  });

  assert.equal(saved.modelVersion, "futures-foresight-llm");
  assert.equal(saved.scenarios.length, 4);
  assert.equal(listFuturesSimulationsForOrg(alice.id, organization.id).length, 1);

  assert.throws(
    () => listFuturesSimulationsForOrg(bob.id, organization.id),
    /FORBIDDEN_OR_NOT_FOUND/
  );

  const db = getSqliteDb();
  const run = db
    .prepare(`select agent_name, cost_usd from agent_runs where organization_id = ?`)
    .get(organization.id) as { agent_name: string; cost_usd: number };
  assert.equal(run.agent_name, "StrategicForesightAgent");
  assert.ok(run.cost_usd > 0);
});
