import assert from "node:assert/strict";
import test from "node:test";
import { LLMInvoker } from "../src/lib/agents/llm-provider";
import { createOrganizationWithProfile, registerUser } from "../src/lib/db/repository";
import { getSqliteDb, resetSqliteForTests } from "../src/lib/db/sqlite-store";
import {
  generateAndStoreOrgDesign,
  listOrgDesignsForOrg,
} from "../src/lib/org-designer/repository";

test("org designer generates 3 distinct structural models deterministically and enforces tenant isolation", async () => {
  process.env.ORGX_SQLITE_PATH = ":memory:";
  resetSqliteForTests();

  const alice = registerUser({
    email: "od-alice@orgx.test",
    fullName: "Alice Designer",
    password: "Password123!",
  });
  const bob = registerUser({
    email: "od-bob@orgx.test",
    fullName: "Bob Designer",
    password: "Password123!",
  });

  const { organization } = createOrganizationWithProfile(alice.id, {
    organizationName: "DesignCo",
    industry: "B2B SaaS",
    headcountBand: "26-75",
    growthStage: "series-a",
    operatingModelType: "functional-hierarchy",
    primaryGeography: "International",
    primaryChallenge: "Scaling headcount without adding middle management layers.",
  });

  const blueprint = await generateAndStoreOrgDesign({
    userId: alice.id,
    invoker: null,
    input: {
      organizationId: organization.id,
      designGoal: "human_agent_transition",
      targetHeadcountBand: "76-200",
      automationAmbition: "ai_native",
      constraints: "Keep compliance review human-owned.",
    },
  });

  assert.equal(blueprint.options.length, 3);
  assert.equal(blueprint.recommendedOptionIndex, 2); // ai_native selects Human-Agent Mesh
  assert.equal(blueprint.modelVersion, "org-designer-v1");
  assert.equal(listOrgDesignsForOrg(alice.id, organization.id).length, 1);

  assert.throws(
    () => listOrgDesignsForOrg(bob.id, organization.id),
    /FORBIDDEN_OR_NOT_FOUND/
  );
});

test("org designer supports custom LLM invoker and logs telemetry to agent_runs", async () => {
  process.env.ORGX_SQLITE_PATH = ":memory:";
  resetSqliteForTests();

  const user = registerUser({
    email: "od-llm@orgx.test",
    fullName: "LLM Designer",
    password: "Password123!",
  });

  const { organization } = createOrganizationWithProfile(user.id, {
    organizationName: "MeshOrg",
    industry: "AI Systems",
    headcountBand: "26-75",
    growthStage: "series-a",
    operatingModelType: "founder-hub",
    primaryGeography: "Global",
    primaryChallenge: "Founder bottlenecks.",
  });

  const unit = {
    unitName: "Core Squad",
    mission: "Deliver product outcomes with bounded agent automation.",
    humanRoles: ["Squad Lead", "Product Engineer"],
    agentCopilots: ["QA Triage Agent"],
    decisionRights: "Full autonomy on reversible Type-2 choices.",
  };

  const option = (name: string) => ({
    name,
    archetype: "Adaptive Pod",
    summary: "Decoupled cross-functional pod paired with specialist copilots.",
    coordinationTaxChange: "-40% alignment sync time",
    squadTopology: [unit, { ...unit, unitName: "Enabling Core" }],
    pros: ["Fast local decisions", "Low coordination overhead"],
    tradeOffs: ["Requires shared standards", "Needs clear guardrails"],
    migrationSteps: ["Define decision thresholds", "Pilot on one stream"],
  });

  const mockInvoker: LLMInvoker = async () => ({
    modelName: "org-designer-llm",
    inputTokens: 420,
    outputTokens: 610,
    costUsd: 0.001125,
    latencyMs: 55,
    content: JSON.stringify({
      recommendedOptionIndex: 0,
      executiveRationale: "MeshOrg benefits most from immediate pod decoupling.",
      options: [option("Opt 1"), option("Opt 2"), option("Opt 3")],
      transitionGuardrails: [
        "Pilot on one stream first.",
        "Keep human gates on production security.",
      ],
    }),
  });

  const saved = await generateAndStoreOrgDesign({
    userId: user.id,
    invoker: mockInvoker,
    input: {
      organizationId: organization.id,
      designGoal: "reduce_founder_bottlenecks",
      targetHeadcountBand: "76-200",
      automationAmbition: "balanced",
      constraints: "",
    },
  });

  assert.equal(saved.modelVersion, "org-designer-llm");
  const db = getSqliteDb();
  const run = db
    .prepare(`select agent_name, cost_usd from agent_runs where organization_id = ?`)
    .get(organization.id) as { agent_name: string; cost_usd: number };
  assert.equal(run.agent_name, "OrgStructureDesignerAgent");
  assert.ok(run.cost_usd > 0);
});
