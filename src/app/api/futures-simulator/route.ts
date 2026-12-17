import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/session";
import {
  listFuturesSimulationsForOrg,
  runAndSaveFuturesSimulation,
} from "@/lib/futures-simulator/repository";
import { SimulateFuturesInputSchema } from "@/lib/futures-simulator/types";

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
    const scenarios = listFuturesSimulationsForOrg(session.userId, orgId);
    return NextResponse.json({ scenarios });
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
    const parsed = SimulateFuturesInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid futures simulation payload", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const simulation = await runAndSaveFuturesSimulation({
      userId: session.userId,
      input: parsed.data,
    });
    return NextResponse.json({ simulation }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN_OR_NOT_FOUND") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json(
      { error: "Failed to simulate strategic futures." },
      { status: 500 }
    );
  }
}
