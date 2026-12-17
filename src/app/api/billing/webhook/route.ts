import { NextResponse } from "next/server";
import { PLAN_CATALOG, PlanTier } from "@/lib/billing/plans";
import { verifyStripeWebhookSignature } from "@/lib/billing/stripe";
import { activatePlanForOrganization } from "@/lib/db/repository";

export async function POST(req: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json(
      { error: "STRIPE_WEBHOOK_SECRET is not configured." },
      { status: 503 }
    );
  }

  const rawBody = await req.text();
  const signature = req.headers.get("stripe-signature");

  if (!verifyStripeWebhookSignature(rawBody, signature, webhookSecret)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    const event = JSON.parse(rawBody) as {
      type: string;
      data?: {
        object?: {
          id?: string;
          client_reference_id?: string;
          customer?: string;
          subscription?: string;
          amount_total?: number;
          metadata?: { organizationId?: string; planTier?: string };
        };
      };
    };

    if (event.type === "checkout.session.completed") {
      const obj = event.data?.object;
      const organizationId =
        obj?.metadata?.organizationId || obj?.client_reference_id;
      const planTier = (obj?.metadata?.planTier || "explorer") as PlanTier;

      if (organizationId && planTier in PLAN_CATALOG) {
        await activatePlanForOrganization({
          organizationId,
          planTier,
          amountCents:
            obj?.amount_total ?? PLAN_CATALOG[planTier].priceUsd * 100,
          status: "succeeded",
          stripeCheckoutSessionId: obj?.id ?? null,
          stripeCustomerId: obj?.customer ?? null,
          stripeSubscriptionId: obj?.subscription ?? null,
        });
      }
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 400 }
    );
  }
}
