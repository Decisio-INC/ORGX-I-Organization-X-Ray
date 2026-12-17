import { createHmac } from "node:crypto";
import assert from "node:assert/strict";
import test from "node:test";
import { getEntitlements } from "../src/lib/billing/plans";
import { verifyStripeWebhookSignature } from "../src/lib/billing/stripe";
import {
  activatePlanForOrganization,
  createOrganizationWithProfile,
  getAdminTelemetrySummary,
  getOrganizationPlanTier,
  listPaymentsForOrganization,
  registerUser,
} from "../src/lib/db/repository";
import { resetSqliteForTests } from "../src/lib/db/sqlite-store";

test("plan entitlements enforce export capabilities per tier", () => {
  assert.equal(getEntitlements("free").canExportPdf, false);
  assert.equal(getEntitlements("free").canExportPptx, false);
  assert.equal(getEntitlements("explorer").canExportPdf, true);
  assert.equal(getEntitlements("explorer").canExportPptx, false);
  assert.equal(getEntitlements("pro").canExportPdf, true);
  assert.equal(getEntitlements("pro").canExportPptx, true);
  assert.equal(getEntitlements("business").maxOrganizations, 10);
});

test("Stripe HMAC-SHA256 webhook signature verifier rejects tampered payloads", () => {
  const secret = "whsec_test_secret_123";
  const payload = JSON.stringify({ id: "evt_1", type: "checkout.session.completed" });
  const ts = "1765970000";
  const sig = createHmac("sha256", secret).update(`${ts}.${payload}`).digest("hex");

  assert.equal(verifyStripeWebhookSignature(payload, `t=${ts},v1=${sig}`, secret), true);
  assert.equal(verifyStripeWebhookSignature(`${payload} `, `t=${ts},v1=${sig}`, secret), false);
  assert.equal(verifyStripeWebhookSignature(payload, `t=${ts},v1=deadbeef`, secret), false);
});

test("plan activation is idempotent, records payment & email, and updates admin telemetry", async () => {
  process.env.ORGX_SQLITE_PATH = ":memory:";
  resetSqliteForTests();

  const user = registerUser({
    email: "billing@orgx.test",
    fullName: "Billing Founder",
    password: "Password123!",
  });

  const { organization } = createOrganizationWithProfile(user.id, {
    organizationName: "Billing Corp",
    industry: "FinTech",
    headcountBand: "26-75",
    growthStage: "series-a",
    operatingModelType: "functional-hierarchy",
    primaryGeography: "International",
    primaryChallenge: "Scaling ops and decision rights.",
  });

  assert.equal(getOrganizationPlanTier(organization.id), "free");

  await activatePlanForOrganization({
    organizationId: organization.id,
    planTier: "pro",
    amountCents: 14900,
    status: "succeeded",
    stripeCheckoutSessionId: "cs_test_001",
    actorUserId: user.id,
  });

  // Duplicate webhook replay with same session ID must be idempotent
  await activatePlanForOrganization({
    organizationId: organization.id,
    planTier: "pro",
    amountCents: 14900,
    status: "succeeded",
    stripeCheckoutSessionId: "cs_test_001",
  });

  assert.equal(getOrganizationPlanTier(organization.id), "pro");
  const payments = listPaymentsForOrganization(user.id, organization.id);
  assert.equal(payments.length, 1);
  assert.equal(payments[0].amountCents, 14900);

  const admin = getAdminTelemetrySummary();
  assert.equal(admin.paidOrganizations, 1);
  assert.equal(admin.totalRevenueUsd, 149);
  assert.equal(admin.emailsLogged, 1);
});
