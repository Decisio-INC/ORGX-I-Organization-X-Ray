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
      <header className="max-w-3xl space-y-4 border-b border-[var(--border-hairline)] pb-8">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold">
          AI Automation ROI Calculator · Financial &amp; Governance Case
        </p>
        <h1 className="font-serif text-4xl font-semibold text-[var(--ink-primary)] leading-tight">
          Model Efficiency Gains, Full-Cycle Costs, Payback &amp; Governance Risk
        </h1>
        <div className="space-y-3 text-base text-[var(--ink-secondary)] leading-relaxed">
          <p>
            Optimistic AI business cases routinely omit human-in-the-loop QA
            hours, inference token variance, integration maintenance, and
            regulatory exception overhead—producing fragile CFO commitments.
          </p>
          <p>
            This deterministic financial engine benchmarks net Year-1 ROI,
            break-even payback months, conservative versus optimistic sensitivity
            bands, and governance risk thresholds grounded in CFO-grade unit
            economics.
          </p>
        </div>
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
