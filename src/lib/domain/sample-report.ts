import { computeDeterministicDiagnostic } from "../scoring/engine";
import {
  runQualityAssuranceGate,
  synthesizeDeterministicAutomationOpportunities,
  synthesizeDeterministicOrgDesign,
} from "../agents/specialists";
import { AssessmentAnswerInput, CanonicalDiagnosticObject, CompanyProfileRecord } from "../domain/types";

const SAMPLE_PROFILE: CompanyProfileRecord = {
  id: "sample-profile-veloce",
  organizationId: "sample-org-veloce",
  industry: "B2B SaaS / Workflow Infrastructure",
  headcountBand: "26-75",
  growthStage: "series-a",
  operatingModelType: "functional-hierarchy",
  primaryGeography: "North America & Europe",
  foundedYear: 2022,
  primaryChallenge:
    "Engineering and GTM coordination slows down every product launch, and strategic approvals still bottleneck on the two co-founders.",
  updatedAt: "2026-12-01T10:00:00.000Z",
};

const SAMPLE_ANSWERS: AssessmentAnswerInput[] = [
  {
    questionId: "str_role_clarity",
    dimensionKey: "structure",
    numericValue: 4,
    textEvidence: "Job titles and functional departments are documented in Notion.",
    confidenceSelfRating: "high",
  },
  {
    questionId: "str_layers_span",
    dimensionKey: "structure",
    numericValue: 3,
    confidenceSelfRating: "high",
  },
  {
    questionId: "str_silos",
    dimensionKey: "structure",
    numericValue: 2,
    textEvidence: "Product, Engineering, and Customer Success maintain separate backlogs.",
    confidenceSelfRating: "high",
  },
  {
    questionId: "str_founder_dependency",
    dimensionKey: "structure",
    numericValue: 4,
    textEvidence: "Co-founders still step into daily customer escalation and roadmap trade-offs.",
    confidenceSelfRating: "high",
  },
  {
    questionId: "str_structural_flexibility",
    dimensionKey: "structure",
    numericValue: 3,
    confidenceSelfRating: "medium",
  },
  {
    questionId: "dec_rights_clarity",
    dimensionKey: "decision_making",
    numericValue: 4,
    textEvidence: "RACI matrix exists for quarterly planning.",
    confidenceSelfRating: "medium",
  },
  {
    questionId: "dec_founder_bottleneck",
    dimensionKey: "decision_making",
    numericValue: 5,
    textEvidence: "Pricing exceptions, mid-size hires, and release scope all wait on CEO sign-off.",
    confidenceSelfRating: "high",
  },
  {
    questionId: "dec_velocity",
    dimensionKey: "decision_making",
    numericValue: 2,
    confidenceSelfRating: "high",
  },
  {
    questionId: "dec_information_quality",
    dimensionKey: "decision_making",
    numericValue: 3,
    confidenceSelfRating: "medium",
  },
  {
    questionId: "dec_uncertainty",
    dimensionKey: "decision_making",
    numericValue: 3,
    confidenceSelfRating: "medium",
  },
  {
    questionId: "col_meeting_load",
    dimensionKey: "collaboration",
    numericValue: 2,
    textEvidence: "Team leads average 22 hours/week in recurring alignment syncs.",
    confidenceSelfRating: "high",
  },
  {
    questionId: "col_info_flow",
    dimensionKey: "collaboration",
    numericValue: 4,
    confidenceSelfRating: "medium",
  },
  {
    questionId: "col_coordination_cost",
    dimensionKey: "collaboration",
    numericValue: 4,
    confidenceSelfRating: "high",
  },
  {
    questionId: "col_knowledge_sharing",
    dimensionKey: "collaboration",
    numericValue: 3,
    confidenceSelfRating: "medium",
  },
  {
    questionId: "col_conflict_resolution",
    dimensionKey: "collaboration",
    numericValue: 3,
    confidenceSelfRating: "medium",
  },
  {
    questionId: "ops_handoffs_waits",
    dimensionKey: "operational_flow",
    numericValue: 3,
    confidenceSelfRating: "high",
  },
  {
    questionId: "ops_rework",
    dimensionKey: "operational_flow",
    numericValue: 4,
    textEvidence: "Enterprise onboarding frequently requires rework after sales handoff.",
    confidenceSelfRating: "high",
  },
  {
    questionId: "ops_manual_toil",
    dimensionKey: "operational_flow",
    numericValue: 4,
    textEvidence: "Weekly KPI reporting and billing reconciliation are compiled manually.",
    confidenceSelfRating: "high",
  },
  {
    questionId: "ops_process_ownership",
    dimensionKey: "operational_flow",
    numericValue: 3,
    confidenceSelfRating: "medium",
  },
  {
    questionId: "ops_visibility",
    dimensionKey: "operational_flow",
    numericValue: 3,
    confidenceSelfRating: "medium",
  },
  {
    questionId: "adp_change_response",
    dimensionKey: "adaptability",
    numericValue: 4,
    confidenceSelfRating: "medium",
  },
  {
    questionId: "adp_learning_velocity",
    dimensionKey: "adaptability",
    numericValue: 3,
    confidenceSelfRating: "high",
  },
  {
    questionId: "adp_experimentation",
    dimensionKey: "adaptability",
    numericValue: 3,
    confidenceSelfRating: "medium",
  },
  {
    questionId: "adp_feedback_loops",
    dimensionKey: "adaptability",
    numericValue: 4,
    confidenceSelfRating: "high",
  },
  {
    questionId: "adp_strategic_alignment",
    dimensionKey: "adaptability",
    numericValue: 3,
    confidenceSelfRating: "medium",
  },
  {
    questionId: "ai_data_readiness",
    dimensionKey: "ai_readiness",
    numericValue: 4,
    textEvidence: "Core SaaS stack uses HubSpot, Linear, Postgres, and Zendesk with API access.",
    confidenceSelfRating: "high",
  },
  {
    questionId: "ai_workflow_standardization",
    dimensionKey: "ai_readiness",
    numericValue: 4,
    confidenceSelfRating: "high",
  },
  {
    questionId: "ai_current_adoption",
    dimensionKey: "ai_readiness",
    numericValue: 2,
    textEvidence: "Engineers use coding copilots, but no structured operational agents exist yet.",
    confidenceSelfRating: "high",
  },
  {
    questionId: "ai_governance_security",
    dimensionKey: "ai_readiness",
    numericValue: 2,
    confidenceSelfRating: "high",
  },
  {
    questionId: "ai_human_agent_design",
    dimensionKey: "ai_readiness",
    numericValue: 3,
    confidenceSelfRating: "medium",
  },
];

const BASE_SAMPLE_DIAGNOSTIC = computeDeterministicDiagnostic({
  assessmentId: "sample-assessment-veloce-001",
  organizationId: "sample-org-veloce",
  organizationName: "Veloce Cloud Systems (Fictional Example)",
  profile: SAMPLE_PROFILE,
  answers: SAMPLE_ANSWERS,
  generatedAt: "2026-12-01T10:15:00.000Z",
});

const SAMPLE_OPPORTUNITIES = synthesizeDeterministicAutomationOpportunities(
  SAMPLE_PROFILE,
  BASE_SAMPLE_DIAGNOSTIC
);
const SAMPLE_DESIGN = synthesizeDeterministicOrgDesign(
  SAMPLE_PROFILE,
  BASE_SAMPLE_DIAGNOSTIC
);
const SAMPLE_QA = runQualityAssuranceGate({
  evidenceItems: BASE_SAMPLE_DIAGNOSTIC.evidenceItems,
  findings: BASE_SAMPLE_DIAGNOSTIC.findings,
  recommendations: BASE_SAMPLE_DIAGNOSTIC.recommendations,
  opportunities: SAMPLE_OPPORTUNITIES,
});

const ENRICHED_SAMPLE_DIAGNOSTIC: CanonicalDiagnosticObject = {
  ...BASE_SAMPLE_DIAGNOSTIC,
  schemaVersion: "1.1.0",
  modelVersion: "deterministic-engine-v1+rule-synthesizer-v1",
  promptVersion: "2026.12.v1",
  executiveSummary: SAMPLE_DESIGN.executiveSummary,
  automationOpportunities: SAMPLE_QA.verifiedOpportunities,
  targetOperatingModel: SAMPLE_DESIGN.targetOperatingModel,
  transformationRoadmap: SAMPLE_DESIGN.transformationRoadmap,
  qaSummary: {
    passed: SAMPLE_QA.passed,
    verifiedEvidenceLinks: SAMPLE_QA.verifiedEvidenceLinks,
    rejectedClaimsCount: SAMPLE_QA.rejectedClaimsCount,
    notes: SAMPLE_QA.notes,
  },
};

export const FICTIONAL_SAMPLE_COMPANY = {
  label: "Fictional Sample Organization (Synthetic Demonstration Data)",
  name: "Veloce Cloud Systems (Fictional Example)",
  profile: SAMPLE_PROFILE,
  diagnostic: ENRICHED_SAMPLE_DIAGNOSTIC,
};
