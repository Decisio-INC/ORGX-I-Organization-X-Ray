import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/session";
import { getEntitlements } from "@/lib/billing/plans";
import {
  getAssessmentForUser,
  getOrganizationPlanTier,
  recordGeneratedReport,
  requireOrgMembership,
} from "@/lib/db/repository";
import { generateExecutivePptxBuffer } from "@/lib/reports/pptx-generator";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const assessment = getAssessmentForUser(session.userId, id);
  if (!assessment || !assessment.canonicalDiagnostic) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const planTier = getOrganizationPlanTier(assessment.organizationId);
  const entitlements = getEntitlements(planTier);
  if (!entitlements.canExportPptx) {
    return NextResponse.json(
      {
        error: "PowerPoint board deck export requires Pro ($149/mo) or Business plan.",
        requiredPlan: "pro",
        upgradeUrl: "/pricing",
      },
      { status: 402 }
    );
  }

  const { profile } = requireOrgMembership(
    session.userId,
    assessment.organizationId
  );
  const pptx = await generateExecutivePptxBuffer(
    assessment.canonicalDiagnostic,
    profile
  );

  recordGeneratedReport({
    userId: session.userId,
    assessmentId: assessment.id,
    organizationId: assessment.organizationId,
    format: "pptx",
    methodologyVersion: assessment.canonicalDiagnostic.methodologyVersion,
    checksum: assessment.canonicalDiagnostic.checksum,
  });

  return new NextResponse(new Uint8Array(pptx), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "Content-Disposition": `attachment; filename="orgx-deck-${assessment.id.slice(0, 8)}.pptx"`,
    },
  });
}
