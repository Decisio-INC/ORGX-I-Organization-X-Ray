"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { HEADCOUNT_BANDS } from "@/lib/domain/types";
import {
  AUTOMATION_AMBITIONS,
  ORG_DESIGN_GOALS,
  ORG_DESIGN_GOAL_LABELS,
  OrgDesignBlueprintRecord,
} from "@/lib/org-designer/types";

interface OrgOption {
  id: string;
  name: string;
}

export function OrgDesignerClient({
  organizations,
  initialBlueprints,
  isAuthenticated,
}: {
  organizations: OrgOption[];
  initialBlueprints: OrgDesignBlueprintRecord[];
  isAuthenticated: boolean;
}) {
  const router = useRouter();
  const [organizationId, setOrganizationId] = useState(
    organizations[0]?.id ?? ""
  );
  const [designGoal, setDesignGoal] = useState<string>(
    "reduce_founder_bottlenecks"
  );
  const [targetHeadcountBand, setTargetHeadcountBand] = useState<string>("76-200");
  const [automationAmbition, setAutomationAmbition] =
    useState<string>("balanced");
  const [constraints, setConstraints] = useState("");
  const [blueprints, setBlueprints] =
    useState<OrgDesignBlueprintRecord[]>(initialBlueprints);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/org-designer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationId,
          designGoal,
          targetHeadcountBand,
          automationAmbition,
          constraints,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to generate organization designs.");
        return;
      }
      setBlueprints((prev) => [data.blueprint, ...prev]);
      router.refresh();
    } catch {
      setError("Network error while generating operating models.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-8 space-y-4">
        <h2 className="font-serif text-2xl font-semibold">
          Sign in to design alternative operating models
        </h2>
        <p className="text-sm text-[var(--ink-secondary)]">
          Generate three tailored organizational structures with squad
          topologies, human-agent roles, decision rights, and migration
          trade-offs.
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
          Create an organization profile first to generate operating models.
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
        <h2 id="designer-heading" className="font-serif text-2xl font-semibold">
          Configure Target Operating Model Parameters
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
          action="/api/org-designer"
          aria-labelledby="designer-heading"
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="od-org" className="text-sm font-semibold">
                Organization
              </label>
              <select
                id="od-org"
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
              <label htmlFor="od-goal" className="text-sm font-semibold">
                Primary Design Goal
              </label>
              <select
                id="od-goal"
                value={designGoal}
                onChange={(e) => setDesignGoal(e.target.value)}
                className="px-3 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
              >
                {ORG_DESIGN_GOALS.map((g) => (
                  <option key={g} value={g}>
                    {ORG_DESIGN_GOAL_LABELS[g]}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="od-headcount" className="text-sm font-semibold">
                Target Scale Horizon
              </label>
              <select
                id="od-headcount"
                value={targetHeadcountBand}
                onChange={(e) => setTargetHeadcountBand(e.target.value)}
                className="px-3 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
              >
                {HEADCOUNT_BANDS.map((b) => (
                  <option key={b} value={b}>
                    {b} employees
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="od-ambition" className="text-sm font-semibold">
                Automation Ambition
              </label>
              <select
                id="od-ambition"
                value={automationAmbition}
                onChange={(e) => setAutomationAmbition(e.target.value)}
                className="px-3 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
              >
                {AUTOMATION_AMBITIONS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="od-constraints" className="text-sm font-semibold">
              Structural Constraints or Non-Negotiables (optional)
            </label>
            <input
              id="od-constraints"
              type="text"
              placeholder="e.g., Must keep dedicated compliance reviewer, remote-first across EU & US"
              value={constraints}
              onChange={(e) => setConstraints(e.target.value)}
              className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="min-h-[48px] px-6 py-3 text-sm font-semibold text-white bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] rounded-md cursor-pointer disabled:opacity-60"
          >
            {submitting
              ? "Designing Operating Models..."
              : "Generate 3 Operating Model Options"}
          </button>
        </form>
      </section>

      {blueprints.length > 0 && (
        <section className="space-y-8">
          {(() => {
            const latest = blueprints[0];
            return (
              <div className="space-y-6">
                <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-6 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs uppercase text-[var(--accent-primary)] font-semibold">
                      Latest Structural Blueprint · {latest.modelVersion}
                    </span>
                    <span className="font-mono text-xs text-[var(--ink-muted)]">
                      Target: {latest.targetHeadcountBand} · {latest.automationAmbition}
                    </span>
                  </div>
                  <h2 className="font-serif text-2xl font-semibold">
                    {ORG_DESIGN_GOAL_LABELS[latest.designGoal]}
                  </h2>
                  <p className="text-sm text-[var(--ink-secondary)]">
                    {latest.executiveRationale}
                  </p>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                  {latest.options.map((opt, idx) => {
                    const isRecommended = idx === latest.recommendedOptionIndex;
                    return (
                      <article
                        key={opt.name}
                        className={`rounded-xl p-6 border flex flex-col justify-between gap-5 ${
                          isRecommended
                            ? "bg-[var(--bg-surface)] border-[var(--accent-primary)] ring-1 ring-[var(--accent-primary)]"
                            : "bg-[var(--bg-surface)] border-[var(--border-hairline)]"
                        }`}
                      >
                        <div className="space-y-4">
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2 font-mono text-xs">
                              <span className="text-[var(--ink-muted)]">
                                {opt.archetype}
                              </span>
                              {isRecommended && (
                                <span className="px-2 py-0.5 rounded bg-[var(--accent-primary)] text-white font-semibold">
                                  RECOMMENDED
                                </span>
                              )}
                            </div>
                            <h3 className="font-serif text-xl font-semibold">
                              {opt.name}
                            </h3>
                            <p className="text-xs text-[var(--ink-secondary)]">
                              {opt.summary}
                            </p>
                            <p className="text-xs font-mono text-emerald-800 bg-emerald-50 border border-emerald-200 rounded px-2.5 py-1">
                              {opt.coordinationTaxChange}
                            </p>
                          </div>

                          <div className="space-y-2.5">
                            <h4 className="font-mono text-xs uppercase text-[var(--ink-muted)]">
                              Unit &amp; Human-Agent Topology
                            </h4>
                            {opt.squadTopology.map((unit) => (
                              <div
                                key={unit.unitName}
                                className="bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-lg p-3 space-y-1 text-xs"
                              >
                                <p className="font-semibold text-[var(--ink-primary)]">
                                  {unit.unitName}
                                </p>
                                <p className="text-[var(--ink-secondary)]">
                                  {unit.mission}
                                </p>
                                <p>
                                  <strong>Humans:</strong>{" "}
                                  {unit.humanRoles.join(", ")}
                                </p>
                                <p className="text-[var(--accent-primary)]">
                                  <strong>Agents:</strong>{" "}
                                  {unit.agentCopilots.join(", ")}
                                </p>
                                <p>
                                  <strong>Decision Rights:</strong>{" "}
                                  {unit.decisionRights}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-2 pt-3 border-t border-[var(--border-hairline)] text-xs">
                          <p>
                            <strong>Pros:</strong> {opt.pros.join(" · ")}
                          </p>
                          <p className="text-[var(--ink-secondary)]">
                            <strong>Trade-offs:</strong>{" "}
                            {opt.tradeOffs.join(" · ")}
                          </p>
                        </div>
                      </article>
                    );
                  })}
                </div>

                <div className="bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-lg p-5 space-y-2 text-xs">
                  <h3 className="font-mono uppercase text-[var(--ink-muted)] font-semibold">
                    Structural Transition Guardrails
                  </h3>
                  <ul className="list-disc pl-5 space-y-1 text-[var(--ink-secondary)]">
                    {latest.transitionGuardrails.map((g) => (
                      <li key={g}>{g}</li>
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
