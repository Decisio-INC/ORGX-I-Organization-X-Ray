import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth/session";
import {
  createAssessment,
  listAssessmentsForUser,
} from "@/lib/db/repository";

const CreateAssessmentSchema = z.object({
  organizationId: z.string().min(1),
  title: z.string().trim().max(160).optional(),
});

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const assessments = listAssessmentsForUser(session.userId);
  return NextResponse.json({ assessments });
}

export async function POST(req: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = CreateAssessmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid assessment request", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const assessment = createAssessment(
      session.userId,
      parsed.data.organizationId,
      parsed.data.title
    );
    return NextResponse.json({ assessment }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN_OR_NOT_FOUND") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json(
      { error: "Failed to create assessment." },
      { status: 500 }
    );
  }
}
