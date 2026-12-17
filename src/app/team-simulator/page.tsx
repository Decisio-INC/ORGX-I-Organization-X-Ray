import { Metadata } from "next";
import { Suspense } from "react";
import { getCurrentSession } from "@/lib/auth/session";
import { listOrganizationsForUser } from "@/lib/db/repository";
import { listTeamSimulationsForOrg } from "@/lib/team-simulator/repository";
import { TeamSimulatorClient } from "@/components/TeamSimulatorClient";

export const metadata: Metadata = {
  title: "Human-Agent Team Simulator",
  description:
    "Explore alternative human-agent team ratios, approval gates, review bottlenecks, and responsibility matrices.",
};

async function TeamSimulatorContent() {
  const session = await getCurrentSession();
  const orgs = session ? listOrganizationsForUser(session.userId) : [];
  const orgOptions = orgs.map((o) => ({
    id: o.organization.id,
    name: o.organization.name,
  }));

  const initialSimulations =
    session && orgOptions.length > 0
      ? listTeamSimulationsForOrg(session.userId, orgOptions[0].id)
      : [];

  return (
    <TeamSimulatorClient
      organizations={orgOptions}
      initialSimulations={initialSimulations}
      isAuthenticated={Boolean(session)}
    />
  );
}

export default function TeamSimulatorPage() {
  return (
    <div className="max-w-[76rem] mx-auto px-5 py-14 space-y-10">
      <header className="max-w-3xl space-y-4 border-b border-[var(--border-hairline)] pb-8">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold">
          Human-Agent Team Simulator · Capacity &amp; Review Modeling
        </p>
        <h1 className="font-serif text-4xl font-semibold text-[var(--ink-primary)] leading-tight">
          Simulate Human-Agent Team Topologies &amp; Approval Gates
        </h1>
        <div className="space-y-3 text-base text-[var(--ink-secondary)] leading-relaxed">
          <p>
            Expanding autonomous agent throughput without recalibrating human
            supervision simply relocates congestion from execution to quality
            review—creating overloaded senior reviewers and rising exception
            latency.
          </p>
          <p>
            Model candidate human-to-agent ratios, handoff exception rates, and
            approval thresholds quantitatively before deployment to inspect net
            weekly throughput, human reviewer saturation, and responsibility
            boundaries across your squads.
          </p>
        </div>
      </header>

      <Suspense
        fallback={
          <div className="text-sm text-[var(--ink-muted)]">
            Loading Human-Agent Team Simulator...
          </div>
        }
      >
        <TeamSimulatorContent />
      </Suspense>
    </div>
  );
}
