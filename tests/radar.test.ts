import assert from "node:assert/strict";
import test from "node:test";
import { LLMInvoker } from "../src/lib/agents/llm-provider";
import { activatePlanForOrganization } from "../src/lib/db/repository";
import {
  createOrganizationWithProfile,
  listAgentRunsForAssessment,
  registerUser,
} from "../src/lib/db/repository";
import { getSqliteDb, resetSqliteForTests } from "../src/lib/db/sqlite-store";
import {
  createRadarSignal,
  generateOrgRadarBriefing,
  listRadarBriefingsForOrg,
  listRadarSignals,
} from "../src/lib/radar/repository";
import { RADAR_CATEGORIES } from "../src/lib/radar/types";

test("radar baseline catalog seeds signals across all 9 foresight categories", () => {
  process.env.ORGX_SQLITE_PATH = ":memory:";
  resetSqliteForTests();

  const signals = listRadarSignals();
  assert.equal(signals.length, 9);
  for (const cat of RADAR_CATEGORIES) {
    assert.ok(signals.some((s) => s.category === cat));
  }

  const custom = createRadarSignal("seed-user", {
    category: "ai_native_orgs",
    title: "Agentic Telemetry Standardized Across Product Squads",
    sourceLabel: "Internal Research",
    sourceUrl: null,
    epistemicStatus: "hypothesis",
    signalSummary: "Squads instrument agent runs with structured schemas.",
    leaderImplications: "Track cost and QA pass rates from day one.",
    relevanceScore: 95,
  });

  assert.equal(custom.category, "ai_native_orgs");
  assert.equal(listRadarSignals("ai_native_orgs").length, 2);
});

test("radar briefing enforces Pro subscription, tenant isolation, and LLM synthesis", async () => {
  process.env.ORGX_SQLITE_PATH = ":memory:";
  resetSqliteForTests();

  const alice = registerUser({
    email: "radar-alice@orgx.test",
    fullName: "Alice Radar",
    password: "Password123!",
  });
  const bob = registerUser({
    email: "radar-bob@orgx.test",
    fullName: "Bob Radar",
    password: "Password123!",
  });

  const { organization } = createOrganizationWithProfile(alice.id, {
    organizationName: "Radar Corp",
    industry: "B2B SaaS",
    headcountBand: "26-75",
    growthStage: "series-a",
    operatingModelType: "functional-hierarchy",
    primaryGeography: "International",
    primaryChallenge: "Too many sync meetings and unclear decision rights.",
  });

  // Free tier blocked
  await assert.rejects(
    () =>
      generateOrgRadarBriefing({
        userId: alice.id,
        organizationId: organization.id,
        invoker: null,
      }),
    /RADAR_SUBSCRIPTION_REQUIRED/
  );

  // Tenant isolation: Bob blocked
  await assert.rejects(
    () =>
      generateOrgRadarBriefing({
        userId: bob.id,
        organizationId: organization.id,
        invoker: null,
      }),
    /FORBIDDEN_OR_NOT_FOUND/
  );

  // Upgrade Alice to Pro
  await activatePlanForOrganization({
    organizationId: organization.id,
    planTier: "pro",
    amountCents: 14900,
    status: "succeeded",
    stripeCheckoutSessionId: "cs_radar_1",
  });

  const signals = listRadarSignals();
  const mockInvoker: LLMInvoker = async () => ({
    modelName: "radar-test-llm",
    inputTokens: 280,
    outputTokens: 190,
    costUsd: 0.000425,
    latencyMs: 31,
    content: JSON.stringify({
      title: "Radar Corp Executive Foresight Brief",
      executiveSynthesis:
        "Radar Corp should pair explicit Type-2 decision thresholds with async weekly memos.",
      strategicImplications: [
        {
          theme: "Decision Architecture",
          implication: "Adopt numeric approval thresholds to remove founder queues.",
          epistemicStatus: "inference",
          signalIds: [signals[0].id],
        },
        {
          theme: "Human-Agent Ops",
          implication: "Pilot read-only synthesis agents for weekly updates.",
          epistemicStatus: "hypothesis",
          signalIds: [signals[1].id],
        },
      ],
      recommendedExperiments: [
        {
          title: "14-Day Async Memo Experiment",
          horizon: "14_day",
          expectedOutcome: "Reclaims 4+ hours/week per lead.",
        },
        {
          title: "Decision Threshold Charter",
          horizon: "30_day",
          expectedOutcome: "Faster reversible product decisions.",
        },
      ],
    }),
  });

  const briefing = await generateOrgRadarBriefing({
    userId: alice.id,
    organizationId: organization.id,
    invoker: mockInvoker,
  });

  assert.equal(briefing.modelVersion, "radar-test-llm");
  assert.equal(listRadarBriefingsForOrg(alice.id, organization.id).length, 1);

  // Verify RadarIntelligenceAgent logged in shared agent_runs
  const db = getSqliteDb();
  const run = db
    .prepare(`select agent_name, cost_usd from agent_runs where organization_id = ?`)
    .get(organization.id) as { agent_name: string; cost_usd: number };
  assert.equal(run.agent_name, "RadarIntelligenceAgent");
  assert.ok(run.cost_usd > 0);
  // Keep reference to listAgentRunsForAssessment unused-free
  assert.equal(typeof listAgentRunsForAssessment, "function");
});
