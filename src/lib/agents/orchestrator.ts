import { createHash } from "node:crypto";
import {
  AssessmentAnswerInput,
  CanonicalDiagnosticObject,
  CompanyProfileRecord,
} from "../domain/types";
import { computeDeterministicDiagnostic } from "../scoring/engine";
import { LLMInvoker, createEnvLLMInvoker } from "./llm-provider";
import {
  AgentTelemetryEntry,
  PROMPT_VERSION,
  runQualityAssuranceGate,
  runSpecialistAgentSet,
} from "./specialists";

export interface OrchestrationResult {
  diagnostic: CanonicalDiagnosticObject;
  telemetry: AgentTelemetryEntry[];
}

export async function runOrgxIntelligencePipeline(params: {
  assessmentId: string;
  organizationId: string;
  organizationName: string;
  profile: CompanyProfileRecord;
  answers: AssessmentAnswerInput[];
  invoker?: LLMInvoker | null;
  generatedAt?: string;
}): Promise<OrchestrationResult> {
  // 1. Deterministic Scoring Engine (never invented by LLM)
  const baseline = computeDeterministicDiagnostic({
    assessmentId: params.assessmentId,
    organizationId: params.organizationId,
    organizationName: params.organizationName,
    profile: params.profile,
    answers: params.answers,
    generatedAt: params.generatedAt,
  });

  // 2. Specialist & Designer Agent Execution
  const resolvedInvoker =
    params.invoker !== undefined ? params.invoker : createEnvLLMInvoker();

  const agentResults = await runSpecialistAgentSet({
    profile: params.profile,
    baseline,
    invoker: resolvedInvoker,
  });

  // 3. QA Verification Gate
  const qaStarted = Date.now();
  const qa = runQualityAssuranceGate({
    evidenceItems: baseline.evidenceItems,
    findings: agentResults.findings,
    recommendations: agentResults.recommendations,
    opportunities: agentResults.opportunities,
  });

  const telemetry: AgentTelemetryEntry[] = [
    ...agentResults.telemetry,
    {
      agentName: "QualityAssuranceAgent",
      modelName: "deterministic-qa-gate-v1",
      promptVersion: PROMPT_VERSION,
      status: qa.passed ? "succeeded" : "rejected_qa",
      inputTokens: 0,
      outputTokens: 0,
      costUsd: 0,
      latencyMs: Date.now() - qaStarted,
      errorMessage: qa.passed ? null : qa.notes.join(" "),
      rawPayload: {
        verifiedEvidenceLinks: qa.verifiedEvidenceLinks,
        rejectedClaimsCount: qa.rejectedClaimsCount,
        notes: qa.notes,
      },
    },
  ];

  // Fallback to deterministic baseline findings/recommendations if QA rejected all LLM outputs
  const finalFindings =
    qa.verifiedFindings.length > 0 ? qa.verifiedFindings : baseline.findings;
  const finalRecommendations =
    qa.verifiedRecommendations.length > 0
      ? qa.verifiedRecommendations
      : baseline.recommendations;

  // 4. Reporting Agent Final Assembly & Canonical Checksum
  const assembledBase: CanonicalDiagnosticObject = {
    ...baseline,
    schemaVersion: "1.1.0",
    modelVersion: agentResults.modelVersion,
    promptVersion: PROMPT_VERSION,
    executiveSummary: agentResults.designer.executiveSummary,
    findings: finalFindings,
    recommendations: finalRecommendations,
    automationOpportunities: qa.verifiedOpportunities,
    targetOperatingModel: agentResults.designer.targetOperatingModel,
    transformationRoadmap: agentResults.designer.transformationRoadmap,
    qaSummary: {
      passed: qa.passed,
      verifiedEvidenceLinks: qa.verifiedEvidenceLinks,
      rejectedClaimsCount: qa.rejectedClaimsCount,
      notes: qa.notes,
    },
  };

  const checksum = createHash("sha256")
    .update(
      JSON.stringify({
        assessmentId: assembledBase.assessmentId,
        methodologyVersion: assembledBase.methodologyVersion,
        modelVersion: assembledBase.modelVersion,
        overallScore: assembledBase.overallScore,
        dimensions: assembledBase.dimensions.map((d) => ({
          k: d.dimensionKey,
          s: d.score,
        })),
        findingsCount: assembledBase.findings.length,
        recommendationsCount: assembledBase.recommendations.length,
        opportunitiesCount: assembledBase.automationOpportunities?.length ?? 0,
      })
    )
    .digest("hex");

  const finalDiagnostic: CanonicalDiagnosticObject = {
    ...assembledBase,
    checksum,
  };

  telemetry.push({
    agentName: "ReportingAgent",
    modelName: "canonical-assembler-v1",
    promptVersion: PROMPT_VERSION,
    status: "succeeded",
    inputTokens: 0,
    outputTokens: 0,
    costUsd: 0,
    latencyMs: 1,
    errorMessage: null,
    rawPayload: {
      checksum,
      schemaVersion: finalDiagnostic.schemaVersion,
    },
  });

  return {
    diagnostic: finalDiagnostic,
    telemetry,
  };
}
