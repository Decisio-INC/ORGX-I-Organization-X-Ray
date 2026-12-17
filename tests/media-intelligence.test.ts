import assert from "node:assert/strict";
import test from "node:test";
import { LLMInvoker } from "../src/lib/agents/llm-provider";
import { createOrganizationWithProfile, registerUser } from "../src/lib/db/repository";
import { getSqliteDb, resetSqliteForTests } from "../src/lib/db/sqlite-store";
import {
  buildMediaMarkdownExport,
  generateMediaPdfBuffer,
  generateMediaPptxBuffer,
} from "../src/lib/media/exports";
import {
  analyzeAndStoreMediaBrief,
  getMediaBriefForUser,
  listMediaBriefsForOrg,
} from "../src/lib/media/repository";
import { CreateMediaBriefInputSchema } from "../src/lib/media/types";

test("media brief schema requires explicit authorizedRightsConfirmed", () => {
  const invalid = CreateMediaBriefInputSchema.safeParse({
    organizationId: "org-1",
    sourceType: "webinar",
    title: "Unauthorized Video",
    transcriptOrNotes: "Some long transcript content exceeding thirty characters.",
    authorizedRightsConfirmed: false,
  });
  assert.equal(invalid.success, false);
});

test("video-to-intelligence extracts structured brief, enforces tenant isolation, and exports MD/PDF/PPTX", async () => {
  process.env.ORGX_SQLITE_PATH = ":memory:";
  resetSqliteForTests();

  const alice = registerUser({
    email: "media-alice@orgx.test",
    fullName: "Alice Media",
    password: "Password123!",
  });
  const bob = registerUser({
    email: "media-bob@orgx.test",
    fullName: "Bob Media",
    password: "Password123!",
  });

  const { organization } = createOrganizationWithProfile(alice.id, {
    organizationName: "Media Intel Corp",
    industry: "SaaS",
    headcountBand: "26-75",
    growthStage: "series-a",
    operatingModelType: "product-squads",
    primaryGeography: "International",
    primaryChallenge: "Too many sync meetings and unclear decision rights.",
  });

  const mockInvoker: LLMInvoker = async () => ({
    modelName: "media-test-llm",
    inputTokens: 310,
    outputTokens: 220,
    costUsd: 0.000485,
    latencyMs: 36,
    content: JSON.stringify({
      executiveSummary:
        "Keynote explains how flat product squads delegate two-way door choices while using agents for async reporting.",
      keyIdeas: [
        "Delegate reversible decisions to squad leads.",
        "Use read-only synthesis agents for weekly status digests.",
      ],
      conceptsAndFrameworks: [
        {
          name: "Two-Way Door Decision Matrix",
          explanation: "Separates reversible edge decisions from irreversible leadership bets.",
        },
      ],
      strategicInsights: [
        "Middle management layers often form to compensate for unwritten decision thresholds.",
        "Async memory enables safe AI agent delegation.",
      ],
      organizationalImplications: [
        "Media Intel Corp can cut alignment meetings by adopting written decision memos.",
        "Agents should stay read-only on production systems.",
      ],
      actionableRecommendations: [
        {
          priority: "P0",
          action: "Publish a 1-page squad decision rights threshold document.",
          ownerRole: "CEO / Head of Product",
        },
        {
          priority: "P1",
          action: "Pilot weekly async metric synthesis via bounded agents.",
          ownerRole: "Head of Operations",
        },
      ],
      structuredKnowledge: {
        topics: ["decision-rights", "human-agent-ops"],
        entitiesMentioned: ["Media Intel Corp"],
        openQuestions: ["Which reversible approvals still route to the CEO?"],
      },
    }),
  });

  const brief = await analyzeAndStoreMediaBrief({
    userId: alice.id,
    invoker: mockInvoker,
    input: {
      organizationId: organization.id,
      sourceType: "webinar",
      title: "Adaptive Org Design Keynote",
      sourceUrl: "https://example.com/keynote",
      transcriptOrNotes:
        "In scaling startups, founder bottlenecks arise when reversible two-way door decisions still wait for executive sign-off. Replacing status meetings with async decision memos enables both human velocity and agent synthesis.",
      authorizedRightsConfirmed: true,
    },
  });

  assert.equal(brief.modelVersion, "media-test-llm");
  assert.equal(listMediaBriefsForOrg(alice.id, organization.id).length, 1);

  // Tenant isolation: Bob blocked
  assert.equal(getMediaBriefForUser(bob.id, brief.id), null);
  assert.throws(
    () => listMediaBriefsForOrg(bob.id, organization.id),
    /FORBIDDEN_OR_NOT_FOUND/
  );

  // Verify telemetry in shared agent_runs
  const db = getSqliteDb();
  const run = db
    .prepare(`select agent_name, cost_usd from agent_runs where organization_id = ?`)
    .get(organization.id) as { agent_name: string; cost_usd: number };
  assert.equal(run.agent_name, "MediaIntelligenceAgent");
  assert.ok(run.cost_usd > 0);

  // Exports: Markdown, PPTX, PDF
  const md = buildMediaMarkdownExport(brief, organization.name);
  assert.ok(md.includes("## Executive Summary"));
  assert.ok(md.includes("Two-Way Door Decision Matrix"));

  const pptx = await generateMediaPptxBuffer(brief, organization.name);
  assert.equal(pptx.subarray(0, 2).toString("utf8"), "PK");

  const pdf = await generateMediaPdfBuffer(brief, organization.name);
  assert.equal(pdf.subarray(0, 5).toString("utf8"), "%PDF-");
});
