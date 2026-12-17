import assert from "node:assert/strict";
import test from "node:test";
import { getApplicableQuestions } from "../src/lib/domain/questionnaire";
import { FICTIONAL_SAMPLE_COMPANY } from "../src/lib/domain/sample-report";
import { CompanyProfileRecord } from "../src/lib/domain/types";
import {
  computeDeterministicDiagnostic,
  scoreToMaturityBand,
} from "../src/lib/scoring/engine";

const BASE_PROFILE: CompanyProfileRecord = {
  id: "prof-1",
  organizationId: "org-1",
  industry: "SaaS",
  headcountBand: "26-75",
  growthStage: "series-a",
  operatingModelType: "functional-hierarchy",
  primaryGeography: "International",
  foundedYear: 2023,
  primaryChallenge: "Decisions stall on founder and coordination overhead is rising.",
  updatedAt: "2026-12-17T10:00:00.000Z",
};

test("maturity band thresholds map accurately", () => {
  assert.equal(scoreToMaturityBand(0), "Critical");
  assert.equal(scoreToMaturityBand(39.9), "Critical");
  assert.equal(scoreToMaturityBand(40), "Developing");
  assert.equal(scoreToMaturityBand(59.9), "Developing");
  assert.equal(scoreToMaturityBand(60), "Established");
  assert.equal(scoreToMaturityBand(74.9), "Established");
  assert.equal(scoreToMaturityBand(75), "Advanced");
  assert.equal(scoreToMaturityBand(89.9), "Advanced");
  assert.equal(scoreToMaturityBand(90), "Leading");
  assert.equal(scoreToMaturityBand(100), "Leading");
});

test("adaptive questionnaire adjusts question count for micro teams (1-9) vs larger (26-75)", () => {
  const micro = getApplicableQuestions("1-9");
  const scale = getApplicableQuestions("26-75");
  assert.ok(micro.length < scale.length);
  assert.equal(micro.some((q) => q.id === "str_silos"), false);
  assert.equal(scale.some((q) => q.id === "str_silos"), true);
});

test("deterministic scoring handles reverse-scored friction and detects contradictions", () => {
  const diag = computeDeterministicDiagnostic({
    assessmentId: "a-1",
    organizationId: "org-1",
    organizationName: "TestCo",
    profile: BASE_PROFILE,
    generatedAt: "2026-12-17T10:00:00.000Z",
    answers: [
      {
        questionId: "str_role_clarity",
        dimensionKey: "structure",
        numericValue: 5,
        confidenceSelfRating: "high",
      },
      {
        questionId: "str_founder_dependency",
        dimensionKey: "structure",
        numericValue: 5, // reverse-scored -> 0 health!
        confidenceSelfRating: "high",
      },
      {
        questionId: "dec_rights_clarity",
        dimensionKey: "decision_making",
        numericValue: 4,
        confidenceSelfRating: "high",
      },
      {
        questionId: "dec_founder_bottleneck",
        dimensionKey: "decision_making",
        numericValue: 5, // reverse-scored -> 0 health!
        confidenceSelfRating: "high",
      },
    ],
  });

  assert.equal(diag.contradictionCount, 2);
  const strDim = diag.dimensions.find((d) => d.dimensionKey === "structure")!;
  // str_role_clarity (w=1.2, 100) + str_founder_dependency (w=1.3, 0) => 120 / 2.5 = 48
  assert.equal(strDim.score, 48);
  assert.equal(strDim.maturityBand, "Developing");
  assert.equal(strDim.contradictions.length, 1);
  assert.ok(diag.checksum.length === 64);
});

test("deterministic scoring produces identical output & checksum across runs", () => {
  const d1 = computeDeterministicDiagnostic({
    assessmentId: "sample-assessment-veloce-001",
    organizationId: "sample-org-veloce",
    organizationName: FICTIONAL_SAMPLE_COMPANY.name,
    profile: FICTIONAL_SAMPLE_COMPANY.profile,
    answers: [],
    generatedAt: "2026-12-01T10:15:00.000Z",
  });
  const d2 = computeDeterministicDiagnostic({
    assessmentId: "sample-assessment-veloce-001",
    organizationId: "sample-org-veloce",
    organizationName: FICTIONAL_SAMPLE_COMPANY.name,
    profile: FICTIONAL_SAMPLE_COMPANY.profile,
    answers: [],
    generatedAt: "2026-12-01T10:15:00.000Z",
  });
  assert.equal(d1.checksum, d2.checksum);
  assert.equal(d1.overallScore, 0);
  assert.equal(d1.confidenceScore, 0);
});
