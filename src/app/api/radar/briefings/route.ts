import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth/session";
import {
  generateOrgRadarBriefing,
  listRadarBriefingsForOrg,
} from "@/lib/radar/repository";
import { RADAR_CATEGORIES } from "@/lib/radar/types";

const GenerateBriefingSchema = z.object({
  organizationId: z.string().min(1),
  focusCategory: z.enum(RADAR_CATEGORIES).optional().nullable(),
});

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
    const briefings = listRadarBriefingsForOrg(session.userId, orgId);
    return NextResponse.json({ briefings });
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
    const parsed = GenerateBriefingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const briefing = await generateOrgRadarBriefing({
      userId: session.userId,
      organizationId: parsed.data.organizationId,
      focusCategory: parsed.data.focusCategory ?? null,
    });
    return NextResponse.json({ briefing }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN_OR_NOT_FOUND") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (
      err instanceof Error &&
      err.message === "RADAR_SUBSCRIPTION_REQUIRED"
    ) {
      return NextResponse.json(
        {
          error:
            "Personalized Radar Briefings require a Pro ($149/mo) or Business subscription.",
          requiredPlan: "pro",
          upgradeUrl: "/pricing",
        },
        { status: 402 }
      );
    }
    return NextResponse.json(
      { error: "Failed to synthesize Radar briefing." },
      { status: 500 }
    );
  }
}
