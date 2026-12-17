import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/session";
import {
  analyzeAndStoreMediaBrief,
  listMediaBriefsForOrg,
} from "@/lib/media/repository";
import { CreateMediaBriefInputSchema } from "@/lib/media/types";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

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
    const briefs = listMediaBriefsForOrg(session.userId, orgId);
    return NextResponse.json({ briefs });
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
}

export async function POST(req: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limit = checkRateLimit({
    key: `media:${session.userId}:${getClientIp(req)}`,
    maxRequests: 15,
    windowMs: 60_000,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many media analysis requests. Please try again shortly." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = CreateMediaBriefInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            "Invalid submission. Please confirm authorized content rights and provide at least 30 characters of content/transcript.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const brief = await analyzeAndStoreMediaBrief({
      userId: session.userId,
      input: parsed.data,
    });
    return NextResponse.json({ brief }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN_OR_NOT_FOUND") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json(
      { error: "Failed to extract media intelligence." },
      { status: 500 }
    );
  }
}
