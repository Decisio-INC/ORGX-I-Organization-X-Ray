import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/session";
import {
  listTeamSimulationsForOrg,
  runAndSaveTeamSimulation,
} from "@/lib/team-simulator/repository";
import { SimulateTeamInputSchema } from "@/lib/team-simulator/types";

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
    const simulations = listTeamSimulationsForOrg(session.userId, orgId);
    return NextResponse.json({ simulations });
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
    const parsed = SimulateTeamInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid simulation parameters", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const simulation = await runAndSaveTeamSimulation({
      userId: session.userId,
      input: parsed.data,
    });
    return NextResponse.json({ simulation }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN_OR_NOT_FOUND") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json(
      { error: "Failed to run team simulation." },
      { status: 500 }
    );
  }
}
