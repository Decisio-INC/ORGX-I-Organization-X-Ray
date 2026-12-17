import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/session";
import {
  listAgentRunsForAssessment,
  submitAndScoreAssessment,
} from "@/lib/db/repository";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limit = checkRateLimit({
    key: `submit:${session.userId}:${getClientIp(_req)}`,
    maxRequests: 10,
    windowMs: 60_000,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many assessment submissions. Please try again shortly." },
      { status: 429 }
    );
  }

  const { id } = await context.params;
  try {
    const assessment = await submitAndScoreAssessment(session.userId, id);
    const agentRuns = listAgentRunsForAssessment(session.userId, id);
    return NextResponse.json({ assessment, agentRuns });
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN_OR_NOT_FOUND") {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json(
      { error: "Failed to score and analyze assessment." },
      { status: 500 }
    );
  }
}
