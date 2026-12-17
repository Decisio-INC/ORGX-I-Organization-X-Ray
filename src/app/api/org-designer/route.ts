import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/session";
import {
  generateAndStoreOrgDesign,
  listOrgDesignsForOrg,
} from "@/lib/org-designer/repository";
import { CreateOrgDesignInputSchema } from "@/lib/org-designer/types";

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
    const blueprints = listOrgDesignsForOrg(session.userId, orgId);
    return NextResponse.json({ blueprints });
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
    const parsed = CreateOrgDesignInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid org design request", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const blueprint = await generateAndStoreOrgDesign({
      userId: session.userId,
      input: parsed.data,
    });
    return NextResponse.json({ blueprint }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN_OR_NOT_FOUND") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json(
      { error: "Failed to generate org design blueprint." },
      { status: 500 }
    );
  }
}
