import { NextResponse } from "next/server";
import { z } from "zod";
import { updateLeadEmailPreferences } from "@/lib/crm/leads-repository";

const PrefSchema = z.object({
  leadId: z.string().min(1),
  unsubscribe: z.boolean().optional(),
  marketingConsent: z.boolean().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = PrefSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }
    const updated = updateLeadEmailPreferences(parsed.data.leadId, {
      unsubscribe: parsed.data.unsubscribe,
      marketingConsent: parsed.data.marketingConsent,
    });
    if (!updated) {
      return NextResponse.json({ error: "Lead record not found" }, { status: 404 });
    }
    return NextResponse.json({ lead: updated });
  } catch {
    return NextResponse.json({ error: "Unable to update preferences" }, { status: 500 });
  }
}
