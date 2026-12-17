import { NextResponse } from "next/server";
import { z } from "zod";
import { scoreHealthCheck } from "@/lib/health-check/engine";
import {
  saveHealthCheckAndLead,
  trackLifecycleEvent,
} from "@/lib/crm/leads-repository";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

const SubmitHealthCheckSchema = z.object({
  email: z.string().email(),
  fullName: z.string().trim().max(120).optional().nullable(),
  companyName: z.string().trim().min(1).max(160),
  companySize: z.enum(["1-9", "10-25", "26-75", "76-200", "200+"]),
  industry: z.string().trim().min(1).max(120),
  leadSource: z.string().trim().max(80).optional(),
  marketingConsent: z.boolean().default(false),
  answers: z.record(z.string(), z.number().int().min(1).max(5)),
});

export async function POST(req: Request) {
  const limit = checkRateLimit({
    key: `healthcheck:${getClientIp(req)}`,
    maxRequests: 20,
    windowMs: 60_000,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again shortly." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();

    if (body?.action === "start") {
      trackLifecycleEvent("health_check_started", "ATTRACT", {
        leadSource: typeof body.leadSource === "string" ? body.leadSource : "direct",
      });
      return NextResponse.json({ recorded: true });
    }

    const parsed = SubmitHealthCheckSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide a valid work email, company details, and answers.", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const result = scoreHealthCheck(parsed.data.answers, {
      companyName: parsed.data.companyName,
      companySize: parsed.data.companySize,
    });

    const saved = await saveHealthCheckAndLead({
      email: parsed.data.email,
      fullName: parsed.data.fullName ?? null,
      companyName: parsed.data.companyName,
      companySize: parsed.data.companySize,
      industry: parsed.data.industry,
      leadSource: parsed.data.leadSource,
      marketingConsent: parsed.data.marketingConsent,
      answers: parsed.data.answers,
      result,
    });

    return NextResponse.json(
      {
        healthCheckId: saved.healthCheckId,
        leadId: saved.lead.id,
        result,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to process Free Health Check." },
      { status: 500 }
    );
  }
}
