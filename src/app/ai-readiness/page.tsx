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
      <header className="max-w-3xl space-y-3 border-b border-[var(--border-hairline)] pb-8">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold">
          Product 4 · AI Readiness Assessment
        </p>
        <h1 className="font-serif text-4xl font-semibold">
          Evaluate Readiness for AI &amp; Agentic Workflows
        </h1>
        <p className="text-lg text-[var(--ink-secondary)]">
          Five-pillar deterministic readiness scoring, security &amp; governance
          blocker detection, and a bounded pilot blueprint before you deploy
          production agents.
        </p>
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
