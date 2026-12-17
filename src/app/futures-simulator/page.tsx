import { Metadata } from "next";
import { Suspense } from "react";
import { getCurrentSession } from "@/lib/auth/session";
import { listOrganizationsForUser } from "@/lib/db/repository";
import { listFuturesSimulationsForOrg } from "@/lib/futures-simulator/repository";
import { FuturesSimulatorClient } from "@/components/FuturesSimulatorClient";

export const metadata: Metadata = {
  title: "Strategic Futures Simulator",
  description:
    "Explore alternative organizational futures, structural breaking points, early warning signals, and no-regret strategic hedges.",
};

async function FuturesContent() {
  const session = await getCurrentSession();
  const orgs = session ? listOrganizationsForUser(session.userId) : [];
  const orgOptions = orgs.map((o) => ({
    id: o.organization.id,
    name: o.organization.name,
  }));

  const initialSimulations =
    session && orgOptions.length > 0
      ? listFuturesSimulationsForOrg(session.userId, orgOptions[0].id)
      : [];

  return (
    <FuturesSimulatorClient
      organizations={orgOptions}
      initialSimulations={initialSimulations}
      isAuthenticated={Boolean(session)}
    />
  );
}

export default function FuturesSimulatorPage() {
  return (
    <div className="max-w-[76rem] mx-auto px-5 py-14 space-y-10">
      <header className="max-w-3xl space-y-3 border-b border-[var(--border-hairline)] pb-8">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold">
          Product 8 · Strategic Futures Simulator
        </p>
        <h1 className="font-serif text-4xl font-semibold">
          Stress-Test Your Operating Model Against Alternative Futures
        </h1>
        <p className="text-lg text-[var(--ink-secondary)]">
          Dynamic resilience forecasting across AI disruption shocks, macro
          contractions, and hyper-growth demand surges—grounded in your ORGX
          organizational telemetry.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="text-sm text-[var(--ink-muted)]">
            Loading Strategic Futures Simulator...
          </div>
        }
      >
        <FuturesContent />
      </Suspense>
    </div>
  );
}
