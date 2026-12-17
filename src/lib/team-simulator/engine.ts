import { createHash } from "node:crypto";
import { z } from "zod";
import { LLMInvoker, createEnvLLMInvoker } from "../agents/llm-provider";
import { PROMPT_VERSION } from "../agents/specialists";
import { CompanyProfileRecord, OrganizationRecord } from "../domain/types";
import {
  ResponsibilityRow,
  SimulateTeamInput,
  SimulationFailureMode,
} from "./types";

const RecommendationsSchema = z.object({
  operatingRecommendations: z.array(z.string().trim().min(10).max(320)).min(2).max(5),
});

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function simulateHumanAgentTeamDeterministic(input: SimulateTeamInput): {
  throughputGainPct: number;
  humanReviewLoadHours: number;
  escalationRiskScore: number;
  coordinationOverheadPct: number;
  responsibilityMatrix: ResponsibilityRow[];
  failureModes: SimulationFailureMode[];
  defaultRecommendations: string[];
} {
  const baselineHumanHours = input.humanCount * 35; // 35 productive hours/week
  const complexityMultiplier =
    input.workflowComplexity === "low"
      ? 0.25
      : input.workflowComplexity === "medium"
        ? 0.45
        : 0.75;

  // Each task takes hours proportional to complexity; agents accelerate routine portion
  const rawTaskHours = input.weeklyTaskVolume * complexityMultiplier * 0.2;
  const routineShare = 1 - input.exceptionRatePct / 100;
  const agentCoverageFactor =
    input.agentCount === 0
      ? 0
      : Math.min(0.85, (input.agentCount / (input.agentCount + 2)) * routineShare);

  const automatedHoursSaved = rawTaskHours * agentCoverageFactor;

  // Human review cost depends strictly on approval policy and agent volume
  const reviewMinutesPerTask =
    input.approvalPolicy === "every_output_human_approved"
      ? 3.5
      : input.approvalPolicy === "exception_based_gates"
        ? 1.2 * (input.exceptionRatePct / 20)
        : 0.8;

  const humanReviewLoadHours = round2(
    input.agentCount === 0
      ? 0
      : (input.weeklyTaskVolume * agentCoverageFactor * reviewMinutesPerTask) / 60
  );

  // Net throughput gain accounts for review overhead
  const netHoursGained = Math.max(-20, automatedHoursSaved - humanReviewLoadHours);
  const throughputGainPct = round2(
    Math.min(180, (netHoursGained / Math.max(1, baselineHumanHours)) * 100)
  );

  // Coordination overhead grows with humanCount^1.2 and shrinks slightly with structured agents
  const humanCoord = Math.min(55, 8 + input.humanCount * 1.4);
  const agentSupervisionCoord = input.agentCount * 1.1;
  const coordinationOverheadPct = round2(
    Math.min(70, humanCoord + agentSupervisionCoord)
  );

  // Escalation risk rises with exception rate, high complexity, and agent-to-human ratio
  const agentToHumanRatio = input.agentCount / input.humanCount;
  const policyRiskOffset =
    input.approvalPolicy === "every_output_human_approved"
      ? -10
      : input.approvalPolicy === "autonomous_read_only_only"
        ? -15
        : 8;

  const rawRisk =
    20 +
    input.exceptionRatePct * 0.85 +
    agentToHumanRatio * 14 +
    (input.workflowComplexity === "high" ? 18 : input.workflowComplexity === "medium" ? 8 : 0) +
    policyRiskOffset;

  const escalationRiskScore = round2(Math.max(5, Math.min(98, rawRisk)));

  const failureModes: SimulationFailureMode[] = [];
  if (input.agentCount === 0) {
    failureModes.push({
      code: "ZERO_AGENT_MANUAL_CEILING",
      severity: "moderate",
      title: "Purely Human Execution Ceiling",
      description:
        "Zero agents configured: routine intake, synthesis, and QA remain entirely manual, capping throughput to headcount.",
    });
  }
  if (humanReviewLoadHours > baselineHumanHours * 0.4) {
    failureModes.push({
      code: "HUMAN_REVIEW_BOTTLENECK",
      severity: "critical",
      title: "Human Approval Queue Overwhelms Capacity",
      description: `Reviewing agent outputs consumes ${humanReviewLoadHours}h/week (${round2((humanReviewLoadHours / baselineHumanHours) * 100)}% of team capacity). Switch routine low-risk checks to exception-based gating.`,
    });
  }
  if (agentToHumanRatio > 3) {
    failureModes.push({
      code: "SPAN_OF_CONTROL_OVERLOAD",
      severity: "high",
      title: "Excessive Agent-to-Human Supervision Ratio",
      description: `Ratio of ${round2(agentToHumanRatio)} agents per human increases exception-handling fatigue and silent drift risk.`,
    });
  }
  if (input.workflowComplexity === "high" && input.exceptionRatePct >= 30) {
    failureModes.push({
      code: "HIGH_EXCEPTION_CASCADE",
      severity: "high",
      title: "High Exception Rate Undermines Agent Reliability",
      description:
        "Over 30% exceptions in a high-complexity workflow requires upstream standardization before expanding agent autonomy.",
    });
  }

  const responsibilityMatrix: ResponsibilityRow[] = [
    {
      workflowStage: "1. Signal & Request Intake",
      humanOwner: "Team Lead (Policy Owner)",
      agentRole:
        input.agentCount > 0
          ? "Intake Validation & Deduplication Agent"
          : "None (Manual Inbox)",
      approvalRule: "Schema validation automatic; malformed inputs flagged to human.",
    },
    {
      workflowStage: "2. Routine Execution & Synthesis",
      humanOwner: `${input.humanCount} Domain Operator(s)`,
      agentRole:
        input.agentCount > 0
          ? `${input.agentCount} Specialist Drafting / Triage Agent(s)`
          : "None (Manual Execution)",
      approvalRule:
        input.approvalPolicy === "every_output_human_approved"
          ? "100% human sign-off before commit."
          : input.approvalPolicy === "autonomous_read_only_only"
            ? "Agents write drafts only; humans commit."
            : "Confidence >= 85% auto-staged; < 85% routed to human.",
    },
    {
      workflowStage: "3. Exception & Edge-Case Resolution",
      humanOwner: "Senior Specialist / Pod Lead",
      agentRole: "Context Retrieval & Root-Cause Summarizer",
      approvalRule: "Mandatory human judgment on all exceptions.",
    },
    {
      workflowStage: "4. Quality, Security & Final Commit",
      humanOwner: "Designated Human Accountable Owner",
      agentRole: "Automated QA Schema & Policy Gate",
      approvalRule:
        "Hard boundary: agents never bypass security, billing, or external commitment gates.",
    },
  ];

  const defaultRecommendations: string[] = [
    `Maintain explicit human ownership over the ${input.exceptionRatePct}% exception stream while routing standardized intake to ${Math.max(1, input.agentCount)} bounded agent(s).`,
    humanReviewLoadHours > baselineHumanHours * 0.35
      ? "Adopt exception-based approval thresholds paired with automated QA schema checks to relieve human reviewer saturation."
      : "Current review load stays within healthy human supervision bandwidth; monitor weekly QA rejection rates.",
    "Instrument per-stage latency and escalation counts before adding additional agents to this configuration.",
  ];

  return {
    throughputGainPct,
    humanReviewLoadHours,
    escalationRiskScore,
    coordinationOverheadPct,
    responsibilityMatrix,
    failureModes,
    defaultRecommendations,
  };
}

export async function runTeamSimulationPipeline(params: {
  organization: OrganizationRecord;
  profile: CompanyProfileRecord;
  input: SimulateTeamInput;
  invoker?: LLMInvoker | null;
}): Promise<{
  throughputGainPct: number;
  humanReviewLoadHours: number;
  escalationRiskScore: number;
  coordinationOverheadPct: number;
  responsibilityMatrix: ResponsibilityRow[];
  failureModes: SimulationFailureMode[];
  operatingRecommendations: string[];
  modelVersion: string;
  checksum: string;
  telemetry: {
    agentName: string;
    modelName: string;
    promptVersion: string;
    status: "succeeded";
    inputTokens: number;
    outputTokens: number;
    costUsd: number;
    latencyMs: number;
    errorMessage: string | null;
  };
}> {
  const sim = simulateHumanAgentTeamDeterministic(params.input);
  const resolvedInvoker =
    params.invoker !== undefined ? params.invoker : createEnvLLMInvoker();

  let operatingRecommendations = sim.defaultRecommendations;
  let modelVersion = "team-simulator-v1";
  let inputTokens = 0;
  let outputTokens = 0;
  let costUsd = 0;
  let latencyMs = 2;
  let errorMessage: string | null = null;

  if (resolvedInvoker) {
    const started = Date.now();
    try {
      const res = await resolvedInvoker({
        systemPrompt: `You are the ORGX Human-Agent Team Simulator Advisor.
Given deterministic queuing metrics and failure modes, return valid JSON ONLY: { operatingRecommendations: string[] (2-5 concise items) }.
Never alter or invent numeric simulation metrics.`,
        userPrompt: JSON.stringify({
          organization: params.organization.name,
          profile: params.profile,
          teamConfig: params.input,
          simulationMetrics: {
            throughputGainPct: sim.throughputGainPct,
            humanReviewLoadHours: sim.humanReviewLoadHours,
            escalationRiskScore: sim.escalationRiskScore,
            coordinationOverheadPct: sim.coordinationOverheadPct,
            failureModes: sim.failureModes,
          },
        }),
      });
      const trimmed = res.content.trim();
      const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
      const parsed = RecommendationsSchema.parse(
        JSON.parse(fenced ? fenced[1].trim() : trimmed)
      );
      operatingRecommendations = parsed.operatingRecommendations;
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
        teamName: params.input.teamName,
        humans: params.input.humanCount,
        agents: params.input.agentCount,
        throughputGainPct: sim.throughputGainPct,
        escalationRiskScore: sim.escalationRiskScore,
        modelVersion,
      })
    )
    .digest("hex");

  return {
    throughputGainPct: sim.throughputGainPct,
    humanReviewLoadHours: sim.humanReviewLoadHours,
    escalationRiskScore: sim.escalationRiskScore,
    coordinationOverheadPct: sim.coordinationOverheadPct,
    responsibilityMatrix: sim.responsibilityMatrix,
    failureModes: sim.failureModes,
    operatingRecommendations,
    modelVersion,
    checksum,
    telemetry: {
      agentName: "TeamSimulatorAdvisorAgent",
      modelName: modelVersion,
      promptVersion: PROMPT_VERSION,
      status: "succeeded",
      inputTokens,
      outputTokens,
      costUsd,
      latencyMs,
      errorMessage,
    },
  };
}
