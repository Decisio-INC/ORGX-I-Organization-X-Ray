import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth/session";
import { saveAssessmentAnswers } from "@/lib/db/repository";
import { AnswerInputSchema } from "@/lib/domain/types";

const SaveAnswersSchema = z.object({
  answers: z.array(AnswerInputSchema).min(1).max(100),
});

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const body = await req.json();
    const parsed = SaveAnswersSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid answers payload", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const result = saveAssessmentAnswers(session.userId, id, parsed.data.answers);
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN_OR_NOT_FOUND") {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json(
      { error: "Failed to save answers." },
      { status: 500 }
    );
  }
}
