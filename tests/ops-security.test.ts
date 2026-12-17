import assert from "node:assert/strict";
import test from "node:test";
import { isAdminEmail } from "../src/lib/auth/session";
import {
  listImprovementProposals,
  runAutonomousOpsCycle,
  updateProposalStatus,
} from "../src/lib/agents/autonomous-ops";
import {
  createAssessment,
  createOrganizationWithProfile,
  deleteUserAccountAndOwnedData,
  getUserById,
  registerUser,
  saveAssessmentAnswers,
  submitAndScoreAssessment,
} from "../src/lib/db/repository";
import { resetSqliteForTests } from "../src/lib/db/sqlite-store";
import { checkRateLimit } from "../src/lib/security/rate-limit";

test("sliding window rate limiter blocks requests exceeding threshold", () => {
  const key = `test-ip-${Date.now()}`;
  assert.equal(checkRateLimit({ key, maxRequests: 2, windowMs: 10_000 }).allowed, true);
  assert.equal(checkRateLimit({ key, maxRequests: 2, windowMs: 10_000 }).allowed, true);
  assert.equal(checkRateLimit({ key, maxRequests: 2, windowMs: 10_000 }).allowed, false);
});

test("autonomous ops cycle computes unit economics and generates reviewable proposals", async () => {
  process.env.ORGX_SQLITE_PATH = ":memory:";
  resetSqliteForTests();

  const user = registerUser({
    email: "ops@orgx.test",
    fullName: "Ops Tester",
    password: "Password123!",
  });

  const { organization } = createOrganizationWithProfile(user.id, {
    organizationName: "Ops Org",
    industry: "SaaS",
    headcountBand: "26-75",
    growthStage: "series-a",
    operatingModelType: "functional-hierarchy",
    primaryGeography: "International",
    primaryChallenge: "Coordination drag and manual ops.",
  });

  const assessment = createAssessment(user.id, organization.id);
  saveAssessmentAnswers(user.id, assessment.id, [
    {
      questionId: "dec_founder_bottleneck",
      dimensionKey: "decision_making",
      numericValue: 4,
      confidenceSelfRating: "high",
    },
  ]);
  await submitAndScoreAssessment(user.id, assessment.id);

  const cycle = runAutonomousOpsCycle();
  assert.equal(cycle.metrics.assessmentsCompleted, 1);
  assert.equal(cycle.metrics.completionRatePct, 100);
  assert.ok(cycle.createdProposals.length >= 3);

  const listed = listImprovementProposals();
  assert.ok(listed.length >= 3);
  assert.equal(updateProposalStatus(listed[0].id, "approved"), true);

  const updated = listImprovementProposals().find((p) => p.id === listed[0].id);
  assert.equal(updated?.status, "approved");
});

test("GDPR account deletion removes user and owned organizations", () => {
  process.env.ORGX_SQLITE_PATH = ":memory:";
  resetSqliteForTests();

  const user = registerUser({
    email: "gdpr@orgx.test",
    fullName: "GDPR User",
    password: "Password123!",
  });

  createOrganizationWithProfile(user.id, {
    organizationName: "EraseMe Corp",
    industry: "SaaS",
    headcountBand: "10-25",
    growthStage: "seed",
    operatingModelType: "founder-hub",
    primaryGeography: "EU",
    primaryChallenge: "Need privacy-first diagnostic.",
  });

  const res = deleteUserAccountAndOwnedData(user.id);
  assert.equal(res.deletedUser, true);
  assert.equal(res.deletedOrganizations, 1);
  assert.equal(getUserById(user.id), null);
});

test("isAdminEmail enforces ORGX_ADMIN_EMAILS allowlist and Vercel strict default", () => {
  const prevAdmins = process.env.ORGX_ADMIN_EMAILS;
  const prevVercel = process.env.VERCEL;
  try {
    delete process.env.ORGX_ADMIN_EMAILS;
    delete process.env.VERCEL;
    assert.equal(isAdminEmail("founder@example.com"), true);

    process.env.VERCEL = "1";
    assert.equal(isAdminEmail("founder@example.com"), false);

    process.env.ORGX_ADMIN_EMAILS = "Admin@Orgx.io, ops@orgx.io ";
    assert.equal(isAdminEmail("admin@orgx.io"), true);
    assert.equal(isAdminEmail("OPS@ORGX.IO"), true);
    assert.equal(isAdminEmail("user@orgx.io"), false);
  } finally {
    if (prevAdmins === undefined) {
      delete process.env.ORGX_ADMIN_EMAILS;
    } else {
      process.env.ORGX_ADMIN_EMAILS = prevAdmins;
    }
    if (prevVercel === undefined) {
      delete process.env.VERCEL;
    } else {
      process.env.VERCEL = prevVercel;
    }
  }
});
