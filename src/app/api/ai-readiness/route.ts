import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/session";
import {
  listAIReadinessForOrg,
  runAndSaveAIReadiness,
} from "@/lib/ai-readiness/repository";
import { RunAIReadinessInputSchema } from "@/lib/ai-readiness/types";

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
    const assessments = listAIReadinessForOrg(session.userId, orgId);
    return NextResponse.json({ assessments });
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
}

export async function POST(req: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = RunAIReadinessInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid AI readiness payload", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const assessment = await runAndSaveAIReadiness({
      userId: session.userId,
      input: parsed.data,
    });
    return NextResponse.json({ assessment }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN_OR_NOT_FOUND") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json(
      { error: "Failed to run AI readiness assessment." },
      { status: 500 }
    );
  }
}
