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
      <header className="max-w-3xl space-y-4 border-b border-[var(--border-hairline)] pb-8">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold">
          Future of Work Radar · Strategic Foresight
        </p>
        <h1 className="font-serif text-4xl font-semibold text-[var(--ink-primary)] leading-tight">
          Continuous Strategic Foresight for Adaptive Leaders
        </h1>
        <div className="space-y-3 text-base text-[var(--ink-secondary)] leading-relaxed">
          <p>
            Generic AI newsletters overwhelm leadership teams with hype rather than
            operating implications. The Future of Work Radar curates verified
            structural shifts across nine organizational domains—spanning
            human-agent decision topologies, flatter value streams, compliance
            gates, and supervisory ratios.
          </p>
          <p>
            For organizations on <strong>ORGX Intelligence</strong> and{" "}
            <strong>Transformation</strong> tiers, specialist synthesis agents
            translate monitored signals directly into executive briefings
            calibrated to your company headcount, growth stage, and industry.
          </p>
        </div>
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
