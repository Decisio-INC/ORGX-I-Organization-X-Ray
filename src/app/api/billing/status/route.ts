import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/session";
import { getEntitlements } from "@/lib/billing/plans";
import {
  getOrganizationPlanTier,
  listPaymentsForOrganization,
  requireOrgMembership,
} from "@/lib/db/repository";

export async function GET(req: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orgId = new URL(req.url).searchParams.get("organizationId");
  if (!orgId) {
    return NextResponse.json(
      { error: "Missing organizationId" },
      { status: 400 }
    );
  }

  try {
    requireOrgMembership(session.userId, orgId);
    const tier = getOrganizationPlanTier(orgId);
    const entitlements = getEntitlements(tier);
    const payments = listPaymentsForOrganization(session.userId, orgId);
    return NextResponse.json({ planTier: tier, entitlements, payments });
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
}
