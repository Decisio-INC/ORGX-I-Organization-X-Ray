import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth/session";
import { PLAN_CATALOG } from "@/lib/billing/plans";
import {
  createStripeCheckoutSession,
  isStripeConfigured,
} from "@/lib/billing/stripe";
import {
  activatePlanForOrganization,
  requireOrgMembership,
} from "@/lib/db/repository";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

const CheckoutSchema = z.object({
  organizationId: z.string().min(1),
  planTier: z.enum([
    "deep_diagnostic",
    "intelligence",
    "transformation",
    "partner_starter",
    "partner_pro",
    "white_label",
    "explorer",
    "pro",
    "business",
  ]),
  billingInterval: z.enum(["month", "year"]).optional(),
  devSimulate: z.boolean().optional(),
});

export async function POST(req: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limit = checkRateLimit({
    key: `checkout:${session.userId}:${getClientIp(req)}`,
    maxRequests: 15,
    windowMs: 60_000,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many checkout requests. Please try again shortly." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = CheckoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid checkout request", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const { organization } = requireOrgMembership(
      session.userId,
      parsed.data.organizationId
    );
    const plan = PLAN_CATALOG[parsed.data.planTier];
    const origin = new URL(req.url).origin;

    if (isStripeConfigured()) {
      const checkout = await createStripeCheckoutSession({
        organizationId: organization.id,
        organizationName: organization.name,
        userEmail: session.email,
        planTier: parsed.data.planTier,
        billingInterval: parsed.data.billingInterval,
        successUrl: `${origin}/dashboard?billing=success&plan=${parsed.data.planTier}`,
        cancelUrl: `${origin}/pricing?billing=canceled`,
      });
      return NextResponse.json({
        mode: "stripe",
        checkoutUrl: checkout.url,
        sessionId: checkout.id,
      });
    }

    if (parsed.data.devSimulate && !process.env.VERCEL) {
      const useAnnual =
        plan.billingMode === "subscription" &&
        parsed.data.billingInterval === "year" &&
        typeof plan.annualPriceUsd === "number";
      const amountUsd =
        useAnnual && plan.annualPriceUsd ? plan.annualPriceUsd : plan.priceUsd;
      const result = await activatePlanForOrganization({
        organizationId: organization.id,
        planTier: parsed.data.planTier,
        amountCents: amountUsd * 100,
        status: "succeeded",
        stripeCheckoutSessionId: `dev_sim_${Date.now()}_${organization.id.slice(0, 8)}`,
        actorUserId: session.userId,
      });
      return NextResponse.json({
        mode: "dev_simulated",
        activatedPlan: result.planTier,
        paymentId: result.id,
      });
    }

    return NextResponse.json(
      {
        mode: "stripe_unconfigured",
        error:
          "Stripe Checkout is awaiting live API keys in deployment settings.",
      },
      { status: 503 }
    );
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN_OR_NOT_FOUND") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json(
      { error: "Unable to initiate Stripe checkout" },
      { status: 500 }
    );
  }
}
