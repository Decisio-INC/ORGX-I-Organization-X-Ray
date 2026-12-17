import assert from "node:assert/strict";
import test from "node:test";
import { getEntitlements } from "../src/lib/billing/plans";
import {
  HEALTH_CHECK_QUESTIONS,
  scoreHealthCheck,
} from "../src/lib/health-check/engine";
import {
  computeBusinessAnalytics,
  listRecentLeads,
  saveHealthCheckAndLead,
  updateLeadEmailPreferences,
} from "../src/lib/crm/leads-repository";
import { resetSqliteForTests } from "../src/lib/db/sqlite-store";

test("commercial product ladder configures $0-$2,499 entitlements cleanly", () => {
  assert.equal(getEntitlements("free").priceUsd, 0);
  assert.equal(getEntitlements("free").canExportPdf, false);

  const deep = getEntitlements("deep_diagnostic");
  assert.equal(deep.priceUsd, 499);
  assert.equal(deep.canExportPdf, true);
  assert.equal(deep.canExportPptx, true);

  const intel = getEntitlements("intelligence");
  assert.equal(intel.priceUsd, 299);
  assert.equal(intel.annualPriceUsd, 2990);
  assert.equal(intel.canAccessRadarBriefings, true);

  const transform = getEntitlements("transformation");
  assert.equal(transform.priceUsd, 999);
  assert.equal(transform.canAccessTransformationSuite, true);

  assert.equal(getEntitlements("partner_starter").maxOrganizations, 5);
  assert.equal(getEntitlements("partner_pro").maxOrganizations, 20);
  assert.equal(getEntitlements("white_label").priceUsd, 2499);
  assert.equal(getEntitlements("white_label").isWhiteLabel, true);
});

test("Free Health Check scores 12 indicators, surfaces 3 friction signals, and builds dynamic offer", () => {
  const answers: Record<string, number> = {};
  for (const q of HEALTH_CHECK_QUESTIONS) {
    answers[q.id] = q.reverseScored ? 5 : 2;
  }

  const res = scoreHealthCheck(answers, {
    companyName: "ScaleCo",
    companySize: "26-75",
  });

  assert.equal(res.dimensions.length, 6);
  assert.equal(res.topThreeFrictionSignals.length, 3);
  assert.ok(res.preliminaryScore < 40);
  assert.equal(res.maturityBand, "Critical");
  assert.equal(res.conversionOffer.recommendedTier, "deep_diagnostic");
  assert.ok(res.conversionOffer.whatWasIdentified.includes("ScaleCo"));
});

test("CRM lead capture respects optional marketing consent and supports unsubscribe", async () => {
  process.env.ORGX_SQLITE_PATH = ":memory:";
  resetSqliteForTests();

  const answers: Record<string, number> = {};
  for (const q of HEALTH_CHECK_QUESTIONS) {
    answers[q.id] = 3;
  }
  const result = scoreHealthCheck(answers, { companyName: "NoSpam LLC" });

  // Case 1: marketingConsent = false -> transactional Day 0 sent, marketing days skipped
  const savedNoConsent = await saveHealthCheckAndLead({
    email: "founder-noconsent@orgx.test",
    companyName: "NoSpam LLC",
    companySize: "26-75",
    industry: "SaaS",
    marketingConsent: false,
    answers,
    result,
  });

  assert.equal(savedNoConsent.lead.marketingConsent, false);
  assert.equal(savedNoConsent.emailSequence.length, 5);
  assert.equal(savedNoConsent.emailSequence[0].status, "sent");
  assert.equal(savedNoConsent.emailSequence[1].status, "skipped_no_consent");
  assert.equal(savedNoConsent.emailSequence[4].status, "skipped_no_consent");

  // Case 2: marketingConsent = true -> marketing steps queued, then unsubscribed
  const savedOptIn = await saveHealthCheckAndLead({
    email: "founder-optin@orgx.test",
    companyName: "OptIn Corp",
    companySize: "76-200",
    industry: "FinTech",
    marketingConsent: true,
    answers,
    result,
  });

  assert.equal(savedOptIn.lead.marketingConsent, true);
  assert.equal(savedOptIn.emailSequence[1].status, "queued");
  assert.equal(savedOptIn.emailSequence[4].status, "queued");

  const afterUnsub = updateLeadEmailPreferences(savedOptIn.lead.id, {
    unsubscribe: true,
  });
  assert.equal(afterUnsub?.unsubscribed, true);
  assert.equal(afterUnsub?.marketingConsent, false);

  const leads = listRecentLeads(10);
  assert.equal(leads.length, 2);

  const analytics = computeBusinessAnalytics();
  assert.equal(analytics.emailCaptureCount, 2);
  assert.equal(analytics.freeAssessmentCompletions, 2);
});
