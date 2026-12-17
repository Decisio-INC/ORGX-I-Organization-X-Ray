import assert from "node:assert/strict";
import test from "node:test";
import { LLMInvoker } from "../src/lib/agents/llm-provider";
import { runOrgxIntelligencePipeline } from "../src/lib/agents/orchestrator";
import { runQualityAssuranceGate } from "../src/lib/agents/specialists";
import {
  createAssessment,
  createOrganizationWithProfile,
  listAgentRunsForAssessment,
  registerUser,
  saveAssessmentAnswers,
  submitAndScoreAssessment,
} from "../src/lib/db/repository";
import { resetSqliteForTests } from "../src/lib/db/sqlite-store";
import { CompanyProfileRecord } from "../src/lib/domain/types";

const PROFILE: CompanyProfileRecord = {
  id: "p-agent",
  organizationId: "org-agent",
  industry: "B2B SaaS",
  headcountBand: "26-75",
  growthStage: "series-a",
  operatingModelType: "functional-hierarchy",
  primaryGeography: "International",
  foundedYear: 2023,
  primaryChallenge: "Decisions bottleneck on founders and weekly reporting is manual.",
  updatedAt: "2026-12-17T10:00:00.000Z",
};

test("pipeline produces full v1.1.0 canonical diagnostic in deterministic fallback mode", async () => {
  const result = await runOrgxIntelligencePipeline({
    assessmentId: "assess-fallback-1",
    organizationId: "org-agent",
    organizationName: "Agentic TestCo",
    profile: PROFILE,
    invoker: null,
    answers: [
      {
        questionId: "dec_founder_bottleneck",
        dimensionKey: "decision_making",
        numericValue: 5,
        confidenceSelfRating: "high",
      },
      {
        questionId: "ops_manual_toil",
        dimensionKey: "operational_flow",
        numericValue: 4,
        confidenceSelfRating: "high",
      },
    ],
  });

  assert.equal(result.diagnostic.schemaVersion, "1.1.0");
  assert.ok(result.diagnostic.executiveSummary);
  assert.ok((result.diagnostic.automationOpportunities?.length ?? 0) >= 2);
  assert.equal(result.diagnostic.transformationRoadmap?.length, 3);
  assert.equal(result.diagnostic.qaSummary?.passed, true);
  assert.ok(result.telemetry.some((t) => t.agentName === "IntakeAgent"));
  assert.ok(result.telemetry.some((t) => t.agentName === "QualityAssuranceAgent"));
  assert.ok(result.telemetry.some((t) => t.agentName === "ReportingAgent"));
});

test("QA gate strips hallucinated evidenceIds and rejects prohibited employee ranking", () => {
  const qa = runQualityAssuranceGate({
    evidenceItems: [
      {
        id: "ev_dec_founder_bottleneck",
        sourceType: "questionnaire_answer",
        sourceRef: "dec_founder_bottleneck",
        dimensionKey: "decision_making",
        claim: "Approvals wait on CEO",
        polarity: "friction",
        weight: 1.3,
      },
    ],
    findings: [
      {
        id: "f1",
        dimensionKey: "decision_making",
        epistemicStatus: "fact",
        severity: "high",
        title: "Grounded Finding",
        summary: "Directly supported by questionnaire evidence.",
        evidenceIds: ["ev_dec_founder_bottleneck", "ev_fake_id"],
        confidence: 85,
      },
      {
        id: "f2",
        dimensionKey: "decision_making",
        epistemicStatus: "inference",
        severity: "high",
        title: "Hallucinated Finding",
        summary: "No valid evidence.",
        evidenceIds: ["ev_does_not_exist"],
        confidence: 80,
      },
      {
        id: "f3",
        dimensionKey: "structure",
        epistemicStatus: "hypothesis",
        severity: "critical",
        title: "Individual performance ranking",
        summary: "Rank employees and fire employee John.",
        evidenceIds: ["ev_dec_founder_bottleneck"],
        confidence: 90,
      },
    ],
    recommendations: [],
    opportunities: [],
  });

  assert.equal(qa.passed, false);
  assert.equal(qa.rejectedClaimsCount, 2);
  assert.equal(qa.verifiedFindings.length, 1);
  assert.deepEqual(qa.verifiedFindings[0].evidenceIds, ["ev_dec_founder_bottleneck"]);
});

test("orchestrator executes custom LLM invoker with token/cost tracking and persists agent_runs", async () => {
  process.env.ORGX_SQLITE_PATH = ":memory:";
  resetSqliteForTests();

  const user = registerUser({
    email: "phase2@orgx.test",
    fullName: "Phase Two Founder",
    password: "Password123!",
  });

  const { organization } = createOrganizationWithProfile(user.id, {
    organizationName: "Phase2 Corp",
    industry: "AI SaaS",
    headcountBand: "26-75",
    growthStage: "series-a",
    operatingModelType: "functional-hierarchy",
    primaryGeography: "International",
    primaryChallenge: "Scaling decisions and manual operational reporting.",
  });

  const assessment = createAssessment(user.id, organization.id);
  saveAssessmentAnswers(user.id, assessment.id, [
    {
      questionId: "dec_founder_bottleneck",
      dimensionKey: "decision_making",
      numericValue: 5,
      confidenceSelfRating: "high",
    },
    {
      questionId: "ai_data_readiness",
      dimensionKey: "ai_readiness",
      numericValue: 4,
      confidenceSelfRating: "high",
    },
  ]);

  const mockInvoker: LLMInvoker = async (req) => {
    if (req.systemPrompt.includes("OrganizationDesignerAgent") || req.systemPrompt.includes("target operating model")) {
      return {
        modelName: "test-llm-v1",
        inputTokens: 400,
        outputTokens: 250,
        costUsd: 0.000575,
        latencyMs: 42,
        content: JSON.stringify({
          executiveSummary:
            "Phase2 Corp displays severe founder approval bottlenecks alongside strong API data readiness.",
          targetOperatingModel: {
            currentPattern: "functional-hierarchy",
            recommendedPattern: "Autonomous Product Squads + Agentic Ops",
            structuralShifts: [
              "Delegate reversible Type-2 decisions to squad leads.",
              "Replace status meetings with async briefs.",
            ],
            humanAgentBoundaries: [
              "Agents synthesize weekly metrics; humans approve scope and strategy.",
              "Strict read-only scopes for initial agent workflows.",
            ],
          },
          transformationRoadmap: [
            {
              horizon: "30_day",
              objective: "Delegate reversible decisions",
              initiatives: ["Publish decision matrix", "Shift to async weekly memos"],
              successMetrics: ["Founder approval queue drops by 50%"],
            },
            {
              horizon: "60_day",
              objective: "Automate weekly KPI reporting",
              initiatives: ["Deploy read-only KPI agent", "Standardize onboarding handoffs"],
              successMetrics: ["8+ hours/week saved"],
            },
            {
              horizon: "90_day",
              objective: "Re-assess organizational health",
              initiatives: ["Run second ORGX X-Ray", "Refine squad boundaries"],
              successMetrics: ["Decision-Making score >= 65"],
            },
          ],
        }),
      };
    }

    if (req.systemPrompt.includes("AI & Automation opportunities")) {
      return {
        modelName: "test-llm-v1",
        inputTokens: 320,
        outputTokens: 210,
        costUsd: 0.000475,
        latencyMs: 35,
        content: JSON.stringify({
          findings: [
            {
              dimensionKey: "ai_readiness",
              epistemicStatus: "inference",
              severity: "positive",
              title: "API-Ready Stack Enables Bounded Ops Agents",
              summary: "Clean data readiness creates immediate automation leverage.",
              evidenceIds: ["ev_ai_data_readiness"],
              confidence: 82,
            },
          ],
          opportunities: [
            {
              workflowName: "Automated KPI Digest",
              agentPattern: "Scheduled Read-Only Synthesizer",
              suitabilityScore: 86,
              implementationComplexity: "low",
              estimatedHoursSavedWeekly: 8,
              assumptions: "Assumes read-only API access to core metrics.",
              governanceRisks: "Require human review before external sharing.",
              evidenceIds: ["ev_ai_data_readiness"],
            },
          ],
          recommendations: [],
        }),
      };
    }

    return {
      modelName: "test-llm-v1",
      inputTokens: 300,
      outputTokens: 180,
      costUsd: 0.00042,
      latencyMs: 30,
      content: JSON.stringify({
        findings: [
          {
            dimensionKey: "decision_making",
            epistemicStatus: "fact",
            severity: "critical",
            title: "Centralized Founder Approval Queue",
            summary: "Decisions stall waiting on CEO sign-off.",
            evidenceIds: ["ev_dec_founder_bottleneck"],
            confidence: 90,
          },
        ],
        recommendations: [
          {
            dimensionKey: "decision_making",
            priority: "P0",
            complexity: "low",
            title: "Delegate Two-Way Door Decisions",
            whatIsHappening: "Founders approve reversible choices.",
            whyItMatters: "Slows shipping velocity.",
            expectedBenefit: "Cuts cycle time substantially.",
            suggestedNextAction: "Publish explicit dollar/risk thresholds.",
            risksAndDependencies: "Requires weekly metric visibility.",
            evidenceIds: ["ev_dec_founder_bottleneck"],
          },
        ],
      }),
    };
  };

  const completed = await submitAndScoreAssessment(user.id, assessment.id, {
    invoker: mockInvoker,
  });

  assert.equal(completed.status, "completed");
  assert.equal(completed.modelVersion, "test-llm-v1");
  assert.equal(completed.canonicalDiagnostic?.qaSummary?.passed, true);

  const runs = listAgentRunsForAssessment(user.id, assessment.id);
  assert.equal(runs.length, 8); // Intake + 4 Specialists + Designer + QA + Reporting
  assert.ok(runs.some((r) => r.agentName === "DecisionIntelligenceAgent" && r.costUsd > 0));
});
