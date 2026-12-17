import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession, isAdminEmail } from "@/lib/auth/session";
import { updateProposalStatus } from "@/lib/agents/autonomous-ops";

const UpdateProposalSchema = z.object({
  proposalId: z.string().min(1),
  status: z.enum(["approved", "dismissed"]),
});

export async function PATCH(req: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isAdminEmail(session.email)) {
    return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = UpdateProposalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const updated = updateProposalStatus(parsed.data.proposalId, parsed.data.status);
  if (!updated) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
