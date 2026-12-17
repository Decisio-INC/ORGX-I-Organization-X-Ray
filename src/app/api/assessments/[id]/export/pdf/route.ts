import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/session";
import { getEntitlements } from "@/lib/billing/plans";
import {
  getAssessmentForUser,
  getOrganizationPlanTier,
  recordGeneratedReport,
  requireOrgMembership,
} from "@/lib/db/repository";
import { generateExecutivePdfBuffer } from "@/lib/reports/pdf-generator";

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
  if (!entitlements.canExportPdf) {
    return NextResponse.json(
      {
        error: "PDF export requires Explorer ($49), Pro, or Business plan.",
        requiredPlan: "explorer",
        upgradeUrl: "/pricing",
      },
      { status: 402 }
    );
  }

  const { profile } = requireOrgMembership(
    session.userId,
    assessment.organizationId
  );
  try {
    const pdf = await generateExecutivePdfBuffer(
      assessment.canonicalDiagnostic,
      profile
    );

    recordGeneratedReport({
      userId: session.userId,
      assessmentId: assessment.id,
      organizationId: assessment.organizationId,
      format: "pdf",
      methodologyVersion: assessment.canonicalDiagnostic.methodologyVersion,
      checksum: assessment.canonicalDiagnostic.checksum,
    });

    return new NextResponse(new Uint8Array(pdf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="orgx-report-${assessment.id.slice(0, 8)}.pdf"`,
      },
    });
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("PDF_BROWSER_UNAVAILABLE")) {
      return NextResponse.json(
        {
          error:
            "PDF rendering requires Chromium (configure PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH or use PowerPoint/JSON exports on serverless).",
        },
        { status: 503 }
      );
    }
    throw err;
  }
}
