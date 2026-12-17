import assert from "node:assert/strict";
import test from "node:test";
import { LLMInvoker } from "../src/lib/agents/llm-provider";
import {
  computeDeterministicAIReadiness,
  scoreToReadinessBand,
} from "../src/lib/ai-readiness/engine";
import {
  listAIReadinessForOrg,
  runAndSaveAIReadiness,
} from "../src/lib/ai-readiness/repository";
import { createOrganizationWithProfile, registerUser } from "../src/lib/db/repository";
import { getSqliteDb, resetSqliteForTests } from "../src/lib/db/sqlite-store";

test("readiness band thresholds and governance blocker detection work deterministically", () => {
  assert.equal(scoreToReadinessBand(25), "Not Ready");
  assert.equal(scoreToReadinessBand(55), "Experimental");
  assert.equal(scoreToReadinessBand(65), "Pilot-Ready");
  assert.equal(scoreToReadinessBand(82), "Production-Ready");
  assert.equal(scoreToReadinessBand(95), "AI-Native");

  const result = computeDeterministicAIReadiness({
    organizationId: "org-1",
    coreSystems: "Slack, Notion",
    targetWorkflows: "Support triage",
    answers: {
      data_apis: 4,
      data_quality: 4,
      wf_rules: 2,
      wf_volume: 2,
      cul_intent: 5, // High adoption push
      cul_capacity: 4,
      sec_boundaries: 1, // Very low security -> triggers CRITICAL_GOVERNANCE_GATE & SHADOW_AI_ACCELERATION_RISK
      sec_approvals: 2,
      obs_evals: 1,
      obs_cost: 2,
    },
  });

  assert.ok(result.governanceGaps.some((g) => g.code === "CRITICAL_GOVERNANCE_GATE"));
  assert.ok(result.governanceGaps.some((g) => g.code === "SHADOW_AI_ACCELERATION_RISK"));
  assert.ok(result.governanceGaps.some((g) => g.code === "UNSTANDARDIZED_WORKFLOW_RISK"));
  assert.equal(result.pillarScores.length, 5);
});

test("ai-readiness pipeline supports custom LLM advisor, enforces tenant isolation, and logs telemetry", async () => {
  process.env.ORGX_SQLITE_PATH = ":memory:";
  resetSqliteForTests();

  const alice = registerUser({
    email: "air-alice@orgx.test",
    fullName: "Alice AI",
    password: "Password123!",
  });
  const bob = registerUser({
    email: "air-bob@orgx.test",
    fullName: "Bob AI",
    password: "Password123!",
  });

  const { organization } = createOrganizationWithProfile(alice.id, {
    organizationName: "AI Ready Corp",
    industry: "SaaS",
    headcountBand: "26-75",
    growthStage: "series-a",
    operatingModelType: "product-squads",
    primaryGeography: "International",
    primaryChallenge: "Want safe agent workflows.",
  });

  const mockInvoker: LLMInvoker = async () => ({
    modelName: "ai-readiness-test-llm",
    inputTokens: 250,
    outputTokens: 175,
    costUsd: 0.000388,
    latencyMs: 28,
    content: JSON.stringify({
      recommendedFirstPilot: "Read-only Zendesk ticket categorization & draft reply assistant.",
      permissionScope: "Read-only Zendesk API + draft staging table; no external send access.",
      humanApprovalGate: "Support lead approves every drafted response before send.",
      day14Milestone: "95% schema compliance across 100 historical tickets in shadow mode.",
      day45Milestone: "Reduce first-response triage time by 35% with zero PII leaks.",
    }),
  });

  const saved = await runAndSaveAIReadiness({
    userId: alice.id,
    invoker: mockInvoker,
    input: {
      organizationId: organization.id,
      coreSystems: "Zendesk, Postgres",
      targetWorkflows: "Support ticket triage",
      answers: {
        data_apis: 4,
        data_quality: 4,
        wf_rules: 4,
        wf_volume: 4,
        cul_intent: 4,
        cul_capacity: 4,
        sec_boundaries: 4,
        sec_approvals: 4,
        obs_evals: 3,
        obs_cost: 3,
      },
    },
  });

  assert.equal(saved.modelVersion, "ai-readiness-test-llm");
  assert.equal(saved.overallReadinessScore, 70);
  assert.equal(saved.readinessBand, "Pilot-Ready");

  // Tenant isolation
  assert.throws(() => listAIReadinessForOrg(bob.id, organization.id), /FORBIDDEN_OR_NOT_FOUND/);

  const db = getSqliteDb();
  const run = db
    .prepare(`select agent_name, cost_usd from agent_runs where organization_id = ?`)
    .get(organization.id) as { agent_name: string; cost_usd: number };
  assert.equal(run.agent_name, "AIReadinessAdvisorAgent");
  assert.ok(run.cost_usd > 0);
});
