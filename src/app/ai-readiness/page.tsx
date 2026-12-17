import { Metadata } from "next";
import { Suspense } from "react";
import { getCurrentSession } from "@/lib/auth/session";
import { listOrganizationsForUser } from "@/lib/db/repository";
import { listAIReadinessForOrg } from "@/lib/ai-readiness/repository";
import { AIReadinessClient } from "@/components/AIReadinessClient";

export const metadata: Metadata = {
  title: "AI Readiness Assessment",
  description:
    "Evaluate your organization's readiness to adopt AI and agentic workflows safely across data, workflows, culture, security, and observability.",
};

async function AIReadinessContent() {
  const session = await getCurrentSession();
  const orgs = session ? listOrganizationsForUser(session.userId) : [];
  const orgOptions = orgs.map((o) => ({
    id: o.organization.id,
    name: o.organization.name,
  }));

  const initialAssessments =
    session && orgOptions.length > 0
      ? listAIReadinessForOrg(session.userId, orgOptions[0].id)
      : [];

  return (
    <AIReadinessClient
      organizations={orgOptions}
      initialAssessments={initialAssessments}
      isAuthenticated={Boolean(session)}
    />
  );
}

export default function AIReadinessPage() {
  return (
    <div className="max-w-[76rem] mx-auto px-5 py-14 space-y-10">
      <header className="max-w-3xl space-y-4 border-b border-[var(--border-hairline)] pb-8">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold">
          AI Readiness Audit · Governance &amp; Pre-Flight Assessment
        </p>
        <h1 className="font-serif text-4xl font-semibold text-[var(--ink-primary)] leading-tight">
          Evaluate Structural Readiness Before Deploying AI &amp; Agentic Workflows
        </h1>
        <div className="space-y-3 text-base text-[var(--ink-secondary)] leading-relaxed">
          <p>
            Automating unstandardized processes with ad-hoc prompts accelerates
            exception queues and compliance exposure rather than operating
            leverage. Before introducing autonomous or copilot workflows,
            leadership teams need objective visibility into data accessibility,
            process repeatability, security boundaries, and exception telemetry.
          </p>
          <p>
            This audit applies five deterministic scoring pillars to detect hard
            governance blockers early and outputs a bounded, reversible 60-day
            pilot architecture tailored to your organization&apos;s actual maturity.
          </p>
        </div>
      </header>

      <Suspense
        fallback={
          <div className="text-sm text-[var(--ink-muted)]">
            Loading AI Readiness Assessment...
          </div>
        }
      >
        <AIReadinessContent />
      </Suspense>
    </div>
  );
}
