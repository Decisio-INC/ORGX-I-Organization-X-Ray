import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/session";
import {
  getAssessmentForUser,
  recordGeneratedReport,
} from "@/lib/db/repository";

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

  recordGeneratedReport({
    userId: session.userId,
    assessmentId: assessment.id,
    organizationId: assessment.organizationId,
    format: "canonical_json",
    methodologyVersion: assessment.canonicalDiagnostic.methodologyVersion,
    checksum: assessment.canonicalDiagnostic.checksum,
  });

  return new NextResponse(
    JSON.stringify(assessment.canonicalDiagnostic, null, 2),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="orgx-canonical-${assessment.id.slice(0, 8)}.json"`,
      },
    }
  );
}
