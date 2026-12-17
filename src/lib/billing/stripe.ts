import { createHmac, timingSafeEqual } from "node:crypto";
import { PlanTier, PLAN_CATALOG } from "./plans";

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

export async function createStripeCheckoutSession(params: {
  organizationId: string;
  organizationName: string;
  userEmail: string;
  planTier: Exclude<PlanTier, "free">;
  billingInterval?: "month" | "year";
  successUrl: string;
  cancelUrl: string;
}): Promise<{ id: string; url: string }> {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error("STRIPE_NOT_CONFIGURED");
  }

  const plan = PLAN_CATALOG[params.planTier];
  const useAnnual =
    plan.billingMode === "subscription" &&
    params.billingInterval === "year" &&
    typeof plan.annualPriceUsd === "number";
  const amountUsd = useAnnual && plan.annualPriceUsd ? plan.annualPriceUsd : plan.priceUsd;

  const form = new URLSearchParams();
  form.set("mode", plan.billingMode === "one_time" ? "payment" : "subscription");
  form.set("success_url", params.successUrl);
  form.set("cancel_url", params.cancelUrl);
  form.set("customer_email", params.userEmail);
  form.set("client_reference_id", params.organizationId);
  form.set("metadata[organizationId]", params.organizationId);
  form.set("metadata[planTier]", params.planTier);
  form.set("metadata[billingInterval]", useAnnual ? "year" : plan.billingMode === "one_time" ? "once" : "month");
  form.set("line_items[0][quantity]", "1");
  form.set("line_items[0][price_data][currency]", "usd");
  form.set("line_items[0][price_data][unit_amount]", String(amountUsd * 100));
  form.set(
    "line_items[0][price_data][product_data][name]",
    `${plan.name} — ${params.organizationName}`
  );
  if (plan.billingMode === "subscription") {
    form.set(
      "line_items[0][price_data][recurring][interval]",
      useAnnual ? "year" : "month"
    );
  }

  const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: form.toString(),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Stripe Checkout failed (${res.status}): ${errText}`);
  }

  const json = (await res.json()) as { id: string; url: string };
  return { id: json.id, url: json.url };
}

export function verifyStripeWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  webhookSecret: string
): boolean {
  if (!signatureHeader || !webhookSecret) return false;
  const parts = Object.fromEntries(
    signatureHeader.split(",").map((kv) => {
      const idx = kv.indexOf("=");
      return idx > 0 ? [kv.slice(0, idx).trim(), kv.slice(idx + 1).trim()] : [kv, ""];
    })
  );

  const timestamp = parts.t;
  const v1 = parts.v1;
  if (!timestamp || !v1) return false;

  const expected = createHmac("sha256", webhookSecret)
    .update(`${timestamp}.${rawBody}`)
    .digest("hex");

  const a = Buffer.from(v1);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
