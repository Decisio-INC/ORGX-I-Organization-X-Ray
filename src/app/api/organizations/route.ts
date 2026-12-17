import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/session";
import {
  createOrganizationWithProfile,
  listOrganizationsForUser,
} from "@/lib/db/repository";
import { CompanyProfileInputSchema } from "@/lib/domain/types";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const organizations = listOrganizationsForUser(session.userId);
  return NextResponse.json({ organizations });
}

export async function POST(req: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = CompanyProfileInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid organization profile", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const result = createOrganizationWithProfile(session.userId, parsed.data);
    return NextResponse.json(result, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create organization profile." },
      { status: 500 }
    );
  }
}
