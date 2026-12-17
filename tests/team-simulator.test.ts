import assert from "node:assert/strict";
import test from "node:test";
import { LLMInvoker } from "../src/lib/agents/llm-provider";
import { createOrganizationWithProfile, registerUser } from "../src/lib/db/repository";
import { getSqliteDb, resetSqliteForTests } from "../src/lib/db/sqlite-store";
import { simulateHumanAgentTeamDeterministic } from "../src/lib/team-simulator/engine";
import {
  listTeamSimulationsForOrg,
  runAndSaveTeamSimulation,
} from "../src/lib/team-simulator/repository";

test("team simulator detects reviewer bottleneck and excessive agent-to-human ratio", () => {
  const overloaded = simulateHumanAgentTeamDeterministic({
    organizationId: "org-1",
    teamName: "Overloaded Ops",
    teamDomain: "customer_operations",
    humanCount: 2, // 70 hrs/wk baseline
    agentCount: 10, // 5:1 ratio > 3
    approvalPolicy: "every_output_human_approved",
    weeklyTaskVolume: 2000,
    exceptionRatePct: 35,
    workflowComplexity: "high",
  });

  assert.ok(overloaded.failureModes.some((f) => f.code === "HUMAN_REVIEW_BOTTLENECK"));
  assert.ok(overloaded.failureModes.some((f) => f.code === "SPAN_OF_CONTROL_OVERLOAD"));
  assert.ok(overloaded.failureModes.some((f) => f.code === "HIGH_EXCEPTION_CASCADE"));
  assert.equal(overloaded.responsibilityMatrix.length, 4);

  const manual = simulateHumanAgentTeamDeterministic({
    organizationId: "org-1",
    teamName: "Manual Only",
    teamDomain: "finance_ops",
    humanCount: 3,
    agentCount: 0,
    approvalPolicy: "every_output_human_approved",
    weeklyTaskVolume: 200,
    exceptionRatePct: 10,
    workflowComplexity: "low",
  });
  assert.ok(manual.failureModes.some((f) => f.code === "ZERO_AGENT_MANUAL_CEILING"));
  assert.equal(manual.throughputGainPct, 0);
});

test("team simulator preserves deterministic metrics with LLM advisor, enforces isolation, and logs telemetry", async () => {
  process.env.ORGX_SQLITE_PATH = ":memory:";
  resetSqliteForTests();

  const alice = registerUser({
    email: "ts-alice@orgx.test",
    fullName: "Alice Sim",
    password: "Password123!",
  });
  const bob = registerUser({
    email: "ts-bob@orgx.test",
    fullName: "Bob Sim",
    password: "Password123!",
  });

  const { organization } = createOrganizationWithProfile(alice.id, {
    organizationName: "SimCorp",
    industry: "SaaS",
    headcountBand: "26-75",
    growthStage: "series-a",
    operatingModelType: "product-squads",
    primaryGeography: "International",
    primaryChallenge: "Balancing automation speed with human QA.",
  });

  const mockInvoker: LLMInvoker = async () => ({
    modelName: "team-sim-llm",
    inputTokens: 290,
    outputTokens: 160,
    costUsd: 0.000385,
    latencyMs: 32,
    content: JSON.stringify({
      operatingRecommendations: [
        "Stage low-risk outputs automatically and route exceptions above 18% to senior leads.",
        "Cap agent-to-human supervision ratio at 3:1 during initial rollout.",
      ],
    }),
  });

  const saved = await runAndSaveTeamSimulation({
    userId: alice.id,
    invoker: mockInvoker,
    input: {
      organizationId: organization.id,
      teamName: "Support Pod Alpha",
      teamDomain: "customer_operations",
      humanCount: 4,
      agentCount: 3,
      approvalPolicy: "exception_based_gates",
      weeklyTaskVolume: 600,
      exceptionRatePct: 18,
      workflowComplexity: "medium",
    },
  });

  assert.equal(saved.modelVersion, "team-sim-llm");
  assert.ok(saved.throughputGainPct > 0);
  assert.equal(listTeamSimulationsForOrg(alice.id, organization.id).length, 1);

  assert.throws(
    () => listTeamSimulationsForOrg(bob.id, organization.id),
    /FORBIDDEN_OR_NOT_FOUND/
  );

  const db = getSqliteDb();
  const run = db
    .prepare(`select agent_name, cost_usd from agent_runs where organization_id = ?`)
    .get(organization.id) as { agent_name: string; cost_usd: number };
  assert.equal(run.agent_name, "TeamSimulatorAdvisorAgent");
  assert.ok(run.cost_usd > 0);
});
