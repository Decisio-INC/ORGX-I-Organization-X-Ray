import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/session";
import { createRadarSignal, listRadarSignals } from "@/lib/radar/repository";
import {
  CreateRadarSignalSchema,
  RADAR_CATEGORIES,
  RadarCategory,
} from "@/lib/radar/types";

export async function GET(req: Request) {
  const cat = new URL(req.url).searchParams.get("category");
  const validCat =
    cat && (RADAR_CATEGORIES as readonly string[]).includes(cat)
      ? (cat as RadarCategory)
      : null;

  const signals = listRadarSignals(validCat);
  return NextResponse.json({ signals });
}

export async function POST(req: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = CreateRadarSignalSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid radar signal", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const signal = createRadarSignal(session.userId, parsed.data);
    return NextResponse.json({ signal }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create radar signal." },
      { status: 500 }
    );
  }
}
