import { NextResponse } from "next/server";
import { getCurrentSession, isAdminEmail } from "@/lib/auth/session";
import { runAutonomousOpsCycle } from "@/lib/agents/autonomous-ops";

export async function POST() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isAdminEmail(session.email)) {
    return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
  }

  const result = runAutonomousOpsCycle();
  return NextResponse.json(result);
}
