import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/session";
import {
  calculateAndSaveRoi,
  listRoiAnalysesForOrg,
} from "@/lib/roi-calculator/repository";
import { CalculateRoiInputSchema } from "@/lib/roi-calculator/types";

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
    const analyses = listRoiAnalysesForOrg(session.userId, orgId);
    return NextResponse.json({ analyses });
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
    const parsed = CalculateRoiInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid ROI calculation inputs", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const analysis = await calculateAndSaveRoi({
      userId: session.userId,
      input: parsed.data,
    });
    return NextResponse.json({ analysis }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN_OR_NOT_FOUND") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json(
      { error: "Failed to calculate automation ROI." },
      { status: 500 }
    );
  }
}
