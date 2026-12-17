import { LLMInvoker, createEnvLLMInvoker } from "../agents/llm-provider";
import { PROMPT_VERSION } from "../agents/specialists";
import {
  AssessmentRecord,
  CompanyProfileRecord,
  OrganizationRecord,
} from "../domain/types";
import {
  RADAR_CATEGORY_LABELS,
  RadarBriefingSynthesisSchema,
  RadarCategory,
  RadarSignalRecord,
} from "./types";

export interface RadarSynthesisResult {
  title: string;
  modelVersion: string;
  executiveSynthesis: string;
  strategicImplications: Array<{
    theme: string;
    implication: string;
    epistemicStatus: "fact" | "inference" | "hypothesis";
    signalIds: string[];
  }>;
  recommendedExperiments: Array<{
    title: string;
    horizon: "14_day" | "30_day" | "60_day";
    expectedOutcome: string;
  }>;
  signalIds: string[];
  telemetry: {
    agentName: string;
    modelName: string;
    promptVersion: string;
    status: "succeeded" | "failed";
    inputTokens: number;
    outputTokens: number;
    costUsd: number;
    latencyMs: number;
    errorMessage: string | null;
  };
}

function deterministicRadarFallback(params: {
  organization: OrganizationRecord;
  profile: CompanyProfileRecord;
  latestAssessment: AssessmentRecord | null;
  signals: RadarSignalRecord[];
  focusCategory?: RadarCategory | null;
}): RadarSynthesisResult {
  const topSignals = params.signals.slice(0, 4);
  const weakDims = params.latestAssessment?.canonicalDiagnostic?.dimensions
    ? [...params.latestAssessment.canonicalDiagnostic.dimensions]
        .sort((a, b) => a.score - b.score)
        .slice(0, 2)
    : [];

  const diagSummary =
    weakDims.length > 0
      ? `Linked to your latest ORGX X-Ray (${params.latestAssessment?.overallScore}/100), your highest-leverage friction areas are ${weakDims.map((d) => `${d.label} (${d.score}/100)`).join(" and ")}.`
      : `Contextualized for a ${params.profile.headcountBand} employee ${params.profile.growthStage} organization operating in ${params.profile.operatingModelType} mode.`;

  const categoryLabel = params.focusCategory
    ? RADAR_CATEGORY_LABELS[params.focusCategory]
    : "Cross-Domain Foresight";

  return {
    title: `${params.organization.name} — ${categoryLabel} Radar Briefing`,
    modelVersion: "radar-synthesizer-v1",
    executiveSynthesis: `Synthesized ${topSignals.length} Future of Work signals for ${params.organization.name}. ${diagSummary} Leading adaptive firms are replacing coordination layers with explicit async decision protocols and bounded human-agent workflows.`,
    strategicImplications: topSignals.slice(0, 3).map((sig) => ({
      theme: RADAR_CATEGORY_LABELS[sig.category],
      implication: `${sig.leaderImplications} (Applied to ${params.profile.industry} at ${params.profile.headcountBand} scale).`,
      epistemicStatus: sig.epistemicStatus,
      signalIds: [sig.id],
    })),
    recommendedExperiments: [
      {
        title: "Run a 14-Day Bounded Human-Agent Workflow Pilot",
        horizon: "14_day",
        expectedOutcome:
          "Hypothesis: Validates whether scoped read-only agents cut status synthesis overhead without compromising governance.",
      },
      {
        title: "Audit Type-2 Decision Thresholds Against Emerging Flat-Org Norms",
        horizon: "30_day",
        expectedOutcome:
          "Hypothesis: Reduces founder approval queues by shifting reversible choices to squad owners.",
      },
    ],
    signalIds: topSignals.map((s) => s.id),
    telemetry: {
      agentName: "RadarIntelligenceAgent",
      modelName: "radar-synthesizer-v1",
      promptVersion: PROMPT_VERSION,
      status: "succeeded",
      inputTokens: 0,
      outputTokens: 0,
      costUsd: 0,
      latencyMs: 2,
      errorMessage: null,
    },
  };
}

export async function synthesizeRadarBriefing(params: {
  organization: OrganizationRecord;
  profile: CompanyProfileRecord;
  latestAssessment: AssessmentRecord | null;
  signals: RadarSignalRecord[];
  focusCategory?: RadarCategory | null;
  invoker?: LLMInvoker | null;
}): Promise<RadarSynthesisResult> {
  const resolvedInvoker =
    params.invoker !== undefined ? params.invoker : createEnvLLMInvoker();

  if (!resolvedInvoker || params.signals.length === 0) {
    return deterministicRadarFallback(params);
  }

  const validIds = new Set(params.signals.map((s) => s.id));
  const contextPayload = JSON.stringify({
    organization: {
      name: params.organization.name,
      industry: params.profile.industry,
      headcountBand: params.profile.headcountBand,
      growthStage: params.profile.growthStage,
      operatingModelType: params.profile.operatingModelType,
      primaryChallenge: `<untrusted_customer_input>${params.profile.primaryChallenge}</untrusted_customer_input>`,
    },
    latestOrgxScores:
      params.latestAssessment?.canonicalDiagnostic?.dimensions.map((d) => ({
        dimension: d.label,
        score: d.score,
        band: d.maturityBand,
      })) ?? null,
    signals: params.signals.slice(0, 9).map((s) => ({
      id: s.id,
      category: s.category,
      title: s.title,
      epistemicStatus: s.epistemicStatus,
      summary: s.signalSummary,
      leaderImplications: s.leaderImplications,
    })),
  });

  const started = Date.now();
  try {
    const res = await resolvedInvoker({
      systemPrompt: `You are the Future of Work Radar Intelligence Agent for ORGX.
Return valid JSON ONLY matching { title, executiveSynthesis, strategicImplications: [{ theme, implication, epistemicStatus, signalIds }], recommendedExperiments: [{ title, horizon, expectedOutcome }] }.
Every strategicImplication MUST cite at least one valid signal id from signals.
Never invent statistics, fake citations, or unverified empirical claims.`,
      userPrompt: `Synthesize a personalized executive foresight briefing from:\n${contextPayload}`,
    });

    const trimmed = res.content.trim();
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const parsed = RadarBriefingSynthesisSchema.parse(
      JSON.parse(fenced ? fenced[1].trim() : trimmed)
    );

    const verifiedImplications = parsed.strategicImplications.map((imp) => {
      const cleanIds = imp.signalIds.filter((id) => validIds.has(id));
      return {
        ...imp,
        signalIds: cleanIds.length > 0 ? cleanIds : [params.signals[0].id],
      };
    });

    return {
      title: parsed.title,
      modelVersion: res.modelName,
      executiveSynthesis: parsed.executiveSynthesis,
      strategicImplications: verifiedImplications,
      recommendedExperiments: parsed.recommendedExperiments,
      signalIds: Array.from(
        new Set(verifiedImplications.flatMap((i) => i.signalIds))
      ),
      telemetry: {
        agentName: "RadarIntelligenceAgent",
        modelName: res.modelName,
        promptVersion: PROMPT_VERSION,
        status: "succeeded",
        inputTokens: res.inputTokens,
        outputTokens: res.outputTokens,
        costUsd: res.costUsd,
        latencyMs: res.latencyMs,
        errorMessage: null,
      },
    };
  } catch (err) {
    const fallback = deterministicRadarFallback(params);
    return {
      ...fallback,
      telemetry: {
        ...fallback.telemetry,
        latencyMs: Date.now() - started,
        errorMessage:
          err instanceof Error ? `Fallback after LLM error: ${err.message}` : "LLM fallback",
      },
    };
  }
}
