import assert from "node:assert/strict";
import test from "node:test";
import { signSessionToken, verifySessionToken } from "../src/lib/auth/session";
import {
  authenticateUser,
  createAssessment,
  createOrganizationWithProfile,
  getAssessmentAnswersForUser,
  getAssessmentForUser,
  registerUser,
  saveAssessmentAnswers,
  submitAndScoreAssessment,
} from "../src/lib/db/repository";
import { resetSqliteForTests } from "../src/lib/db/sqlite-store";

test("end-to-end user registration, org onboarding, save/resume, scoring, and tenant isolation", async () => {
  process.env.ORGX_SQLITE_PATH = ":memory:";
  resetSqliteForTests();

  const alice = registerUser({
    email: "alice@example.com",
    fullName: "Alice Founder",
    roleTitle: "CEO",
    password: "StrongPassword123!",
  });

  const bob = registerUser({
    email: "bob@example.com",
    fullName: "Bob Competitor",
    password: "AnotherPassword123!",
  });

  // Auth verification
  assert.ok(authenticateUser({ email: "alice@example.com", password: "StrongPassword123!" }));
  assert.equal(authenticateUser({ email: "alice@example.com", password: "WrongPassword" }), null);

  // Signed session roundtrip
  const token = signSessionToken({
    userId: alice.id,
    email: alice.email,
    fullName: alice.fullName,
  });
  const verified = verifySessionToken(token);
  assert.equal(verified?.userId, alice.id);
  assert.equal(verifySessionToken(`${token}tampered`), null);

  // Alice creates org + assessment
  const { organization } = createOrganizationWithProfile(alice.id, {
    organizationName: "Alpha Systems",
    industry: "AI Infrastructure",
    headcountBand: "26-75",
    growthStage: "series-a",
    operatingModelType: "functional-hierarchy",
    primaryGeography: "International",
    foundedYear: 2023,
    primaryChallenge: "Decision velocity and cross-team handoffs are slowing growth.",
  });

  const assessment = createAssessment(alice.id, organization.id);
  assert.equal(assessment.status, "draft");

  // Save partial answers & resume
  saveAssessmentAnswers(alice.id, assessment.id, [
    {
      questionId: "str_role_clarity",
      dimensionKey: "structure",
      numericValue: 4,
      textEvidence: "Clear engineering roles, less clear GTM edges.",
      confidenceSelfRating: "high",
    },
    {
      questionId: "dec_founder_bottleneck",
      dimensionKey: "decision_making",
      numericValue: 4,
      confidenceSelfRating: "high",
    },
  ]);

  const saved = getAssessmentAnswersForUser(alice.id, assessment.id);
  assert.equal(saved.length, 2);

  // Tenant isolation: Bob MUST NOT access Alice's org or assessment
  assert.throws(() => createAssessment(bob.id, organization.id), /FORBIDDEN_OR_NOT_FOUND/);
  assert.equal(getAssessmentForUser(bob.id, assessment.id), null);
  assert.throws(() => getAssessmentAnswersForUser(bob.id, assessment.id), /FORBIDDEN_OR_NOT_FOUND/);
  assert.throws(
    () =>
      saveAssessmentAnswers(bob.id, assessment.id, [
        { questionId: "str_role_clarity", dimensionKey: "structure", numericValue: 1, confidenceSelfRating: "low" },
      ]),
    /FORBIDDEN_OR_NOT_FOUND/
  );
  await assert.rejects(() => submitAndScoreAssessment(bob.id, assessment.id), /FORBIDDEN_OR_NOT_FOUND/);

  // Alice submits and gets deterministic diagnostic
  const completed = await submitAndScoreAssessment(alice.id, assessment.id);
  assert.equal(completed.status, "completed");
  assert.ok(completed.overallScore !== null);
  assert.ok(completed.canonicalDiagnostic !== null);
  assert.equal(completed.canonicalDiagnostic?.organizationName, "Alpha Systems");
});
