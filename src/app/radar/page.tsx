import { Metadata } from "next";
import { Suspense } from "react";
import { getCurrentSession } from "@/lib/auth/session";
import { listOrganizationsForUser } from "@/lib/db/repository";
import {
  listRadarBriefingsForOrg,
  listRadarSignals,
} from "@/lib/radar/repository";
import { RadarClient } from "@/components/RadarClient";

export const metadata: Metadata = {
  title: "Future of Work Radar",
  description:
    "Subscription organizational intelligence tracking AI-native operating models, human-agent collaboration, and management innovation.",
};

async function RadarContent() {
  const signals = listRadarSignals();
  const session = await getCurrentSession();

  const orgs = session ? listOrganizationsForUser(session.userId) : [];
  const orgOptions = orgs.map((o) => ({
    id: o.organization.id,
    name: o.organization.name,
    planTier: o.planTier,
  }));

  const initialBriefings =
    session && orgOptions.length > 0
      ? listRadarBriefingsForOrg(session.userId, orgOptions[0].id)
      : [];

  return (
    <RadarClient
      signals={signals}
      organizations={orgOptions}
      initialBriefings={initialBriefings}
      isAuthenticated={Boolean(session)}
    />
  );
}

export default function RadarPage() {
  return (
    <div className="max-w-[76rem] mx-auto px-5 py-14 space-y-10">
      <header className="max-w-3xl space-y-3 border-b border-[var(--border-hairline)] pb-8">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold">
          Product 2 · Future of Work Radar
        </p>
        <h1 className="font-serif text-4xl font-semibold">
          Continuous Strategic Foresight for Adaptive Leaders
        </h1>
        <p className="text-lg text-[var(--ink-secondary)]">
          Monitors organizational innovations, AI-native operating models,
          agentic workflows, and human-agent collaboration—synthesized directly
          into your company context.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="text-sm text-[var(--ink-muted)]">
            Loading Future of Work Radar...
          </div>
        }
      >
        <RadarContent />
      </Suspense>
    </div>
  );
}
