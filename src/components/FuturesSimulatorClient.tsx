"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import {
  DISRUPTION_VELOCITIES,
  MACRO_REGIMES,
  StrategicFuturesRecord,
} from "@/lib/futures-simulator/types";

interface OrgOption {
  id: string;
  name: string;
}

function stressBadge(stress: "Low" | "Moderate" | "High" | "Critical"): string {
  switch (stress) {
    case "Low":
      return "bg-emerald-50 text-emerald-800 border-emerald-200";
    case "Moderate":
      return "bg-sky-50 text-sky-800 border-sky-200";
    case "High":
      return "bg-amber-50 text-amber-800 border-amber-200";
    case "Critical":
      return "bg-red-50 text-red-800 border-red-200";
  }
}

export function FuturesSimulatorClient({
  organizations,
  initialSimulations,
  isAuthenticated,
}: {
  organizations: OrgOption[];
  initialSimulations: StrategicFuturesRecord[];
  isAuthenticated: boolean;
}) {
  const router = useRouter();
  const [organizationId, setOrganizationId] = useState(
    organizations[0]?.id ?? ""
  );
  const [horizonMonths, setHorizonMonths] = useState<6 | 12 | 24 | 36>(24);
  const [macroRegime, setMacroRegime] = useState<string>("volatile_transition");
  const [aiDisruptionVelocity, setAiDisruptionVelocity] =
    useState<string>("moderate");
  const [targetGrowthPct, setTargetGrowthPct] = useState(80);
  const [strategicThesis, setStrategicThesis] = useState(
    "Scale ARR while transitioning core operations to lean human-agent squads."
  );

  const [simulations, setSimulations] =
    useState<StrategicFuturesRecord[]>(initialSimulations);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/futures-simulator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationId,
          horizonMonths: Number(horizonMonths),
          macroRegime,
          aiDisruptionVelocity,
          targetGrowthPct: Number(targetGrowthPct),
          strategicThesis,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to simulate strategic futures.");
        return;
      }
      setSimulations((prev) => [data.simulation, ...prev]);
      router.refresh();
    } catch {
      setError("Network error while running strategic futures simulation.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-8 space-y-4">
        <h2 className="font-serif text-2xl font-semibold">
          Sign in to stress-test your organization against alternative futures
        </h2>
        <p className="text-sm text-[var(--ink-secondary)]">
          Model resilience across AI disruption shocks, macro contractions, and
          hyper-growth demand surges—complete with early warning signals and
          pre-committed trigger actions.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/auth/sign-up"
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[var(--accent-primary)] rounded-md"
          >
            Create Account
          </Link>
          <Link
            href="/auth/sign-in"
            className="px-5 py-2.5 text-sm font-semibold border border-[var(--border-strong)] rounded-md bg-white"
          >
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  if (organizations.length === 0) {
    return (
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-8 space-y-4">
        <p className="text-sm text-[var(--ink-secondary)]">
          Create an organization profile first to simulate strategic futures.
        </p>
        <Link
          href="/onboarding"
          className="inline-block px-5 py-2.5 text-sm font-semibold text-white bg-[var(--accent-primary)] rounded-md"
        >
          Create Organization Profile
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <section className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-6 md:p-8 space-y-5">
        <h2 id="futures-heading" className="font-serif text-2xl font-semibold">
          Configure Strategic Scenario Horizon
        </h2>

        <div aria-live="polite">
          {error && (
            <p
              role="alert"
              className="text-sm text-red-800 bg-red-50 border border-red-200 rounded px-3.5 py-2.5"
            >
              {error}
            </p>
          )}
        </div>

        <form
          method="POST"
          action="/api/futures-simulator"
          aria-labelledby="futures-heading"
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="fs-org" className="text-sm font-semibold">
                Organization
              </label>
              <select
                id="fs-org"
                value={organizationId}
                onChange={(e) => setOrganizationId(e.target.value)}
                className="px-3 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
              >
                {organizations.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="fs-horizon" className="text-sm font-semibold">
                Forecast Horizon
              </label>
              <select
                id="fs-horizon"
                value={horizonMonths}
                onChange={(e) =>
                  setHorizonMonths(Number(e.target.value) as 6 | 12 | 24 | 36)
                }
                className="px-3 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
              >
                <option value={6}>6 Months</option>
                <option value={12}>12 Months</option>
                <option value={24}>24 Months</option>
                <option value={36}>36 Months</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="fs-regime" className="text-sm font-semibold">
                Macro Regime
              </label>
              <select
                id="fs-regime"
                value={macroRegime}
                onChange={(e) => setMacroRegime(e.target.value)}
                className="px-3 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
              >
                {MACRO_REGIMES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="fs-ai-vel" className="text-sm font-semibold">
                AI Disruption Velocity
              </label>
              <select
                id="fs-ai-vel"
                value={aiDisruptionVelocity}
                onChange={(e) => setAiDisruptionVelocity(e.target.value)}
                className="px-3 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
              >
                {DISRUPTION_VELOCITIES.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="fs-growth" className="text-sm font-semibold">
                Target Growth (%)
              </label>
              <input
                id="fs-growth"
                type="number"
                min={0}
                max={300}
                value={targetGrowthPct}
                onChange={(e) => setTargetGrowthPct(Number(e.target.value))}
                className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white font-mono"
              />
            </div>

            <div className="sm:col-span-2 flex flex-col gap-1.5">
              <label htmlFor="fs-thesis" className="text-sm font-semibold">
                Core Strategic Thesis
              </label>
              <input
                id="fs-thesis"
                type="text"
                required
                minLength={10}
                value={strategicThesis}
                onChange={(e) => setStrategicThesis(e.target.value)}
                className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="min-h-[48px] px-6 py-3 text-sm font-semibold text-white bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] rounded-md cursor-pointer disabled:opacity-60"
          >
            {submitting
              ? "Simulating Strategic Futures..."
              : "Simulate 4 Strategic Futures"}
          </button>
        </form>
      </section>

      {simulations.length > 0 && (
        <section className="space-y-6">
          {(() => {
            const latest = simulations[0];
            return (
              <div className="space-y-6">
                <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="font-mono text-xs uppercase text-[var(--accent-primary)] font-semibold">
                      {latest.horizonMonths}-Month Strategic Resilience Forecast ·{" "}
                      {latest.modelVersion}
                    </span>
                    <h2 className="font-serif text-2xl font-semibold mt-1">
                      Baseline Organizational Resilience:{" "}
                      <span className="font-mono">
                        {latest.baselineResilienceScore}/100
                      </span>
                    </h2>
                  </div>
                  <span className="font-mono text-xs text-[var(--ink-muted)]">
                    Checksum: {latest.checksum.slice(0, 14)}...
                  </span>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  {latest.scenarios.map((sc) => (
                    <article
                      key={sc.scenarioKey}
                      className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-6 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs text-[var(--ink-muted)]">
                          {sc.probabilityHypothesis}
                        </span>
                        <span
                          className={`font-mono text-xs font-semibold px-2.5 py-0.5 rounded border ${stressBadge(
                            sc.operatingModelStress
                          )}`}
                        >
                          Stress: {sc.operatingModelStress}
                        </span>
                      </div>

                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-serif text-xl font-semibold">
                          {sc.name}
                        </h3>
                        <span className="font-mono text-xl font-semibold text-[var(--accent-primary)]">
                          {sc.projectedResilienceIndex}/100
                        </span>
                      </div>

                      <p className="text-xs text-[var(--ink-secondary)]">
                        <strong className="text-[var(--ink-primary)]">
                          Structural Breaking Point:
                        </strong>{" "}
                        {sc.structuralBreakingPoint}
                      </p>

                      <div className="text-xs space-y-1">
                        <p className="font-mono uppercase text-[var(--ink-muted)]">
                          Early Warning Signals
                        </p>
                        <ul className="list-disc pl-4 text-[var(--ink-secondary)] space-y-0.5">
                          {sc.earlyWarningSignals.map((sig) => (
                            <li key={sig}>{sig}</li>
                          ))}
                        </ul>
                      </div>

                      <p className="text-xs bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded p-3">
                        <strong>Pre-Committed Trigger Action:</strong>{" "}
                        {sc.preCommittedTriggerAction}
                      </p>
                    </article>
                  ))}
                </div>

                <div className="bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-lg p-6 space-y-2 text-xs">
                  <h3 className="font-mono uppercase text-[var(--ink-muted)] font-semibold">
                    No-Regret Strategic Hedges
                  </h3>
                  <ul className="list-disc pl-5 space-y-1 text-[var(--ink-secondary)]">
                    {latest.strategicHedges.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })()}
        </section>
      )}
    </div>
  );
}
