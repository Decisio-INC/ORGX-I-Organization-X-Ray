import { Metadata } from "next";
import { Suspense } from "react";
import { getCurrentSession } from "@/lib/auth/session";
import { listOrganizationsForUser } from "@/lib/db/repository";
import { listRoiAnalysesForOrg } from "@/lib/roi-calculator/repository";
import { RoiCalculatorClient } from "@/components/RoiCalculatorClient";

export const metadata: Metadata = {
  title: "AI Automation ROI Calculator",
  description:
    "Estimate efficiency gains, implementation and LLM costs, payback period, sensitivity scenarios, and governance risks.",
};

async function RoiContent() {
  const session = await getCurrentSession();
  const orgs = session ? listOrganizationsForUser(session.userId) : [];
  const orgOptions = orgs.map((o) => ({
    id: o.organization.id,
    name: o.organization.name,
  }));

  const initialAnalyses =
    session && orgOptions.length > 0
      ? listRoiAnalysesForOrg(session.userId, orgOptions[0].id)
      : [];

  return (
    <RoiCalculatorClient
      organizations={orgOptions}
      initialAnalyses={initialAnalyses}
      isAuthenticated={Boolean(session)}
    />
  );
}

export default function RoiCalculatorPage() {
  return (
    <div className="max-w-[76rem] mx-auto px-5 py-14 space-y-10">
      <header className="max-w-3xl space-y-3 border-b border-[var(--border-hairline)] pb-8">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold">
          Product 7 · AI Automation ROI Calculator
        </p>
        <h1 className="font-serif text-4xl font-semibold">
          Model Efficiency Gains, Costs, Payback &amp; Governance Risk
        </h1>
        <p className="text-lg text-[var(--ink-secondary)]">
          Deterministic Year-1 ROI modeling with human-review overhead, ongoing
          maintenance, and conservative/base/optimistic sensitivity bands.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="text-sm text-[var(--ink-muted)]">
            Loading AI Automation ROI Calculator...
          </div>
        }
      >
        <RoiContent />
      </Suspense>
    </div>
  );
}
