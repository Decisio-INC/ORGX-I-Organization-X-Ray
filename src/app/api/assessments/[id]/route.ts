import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/session";
import {
  getAssessmentAnswersForUser,
  getAssessmentForUser,
  requireOrgMembership,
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
  if (!assessment) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { organization, profile } = requireOrgMembership(
    session.userId,
    assessment.organizationId
  );
  const answers = getAssessmentAnswersForUser(session.userId, id);

  return NextResponse.json({ assessment, organization, profile, answers });
}
