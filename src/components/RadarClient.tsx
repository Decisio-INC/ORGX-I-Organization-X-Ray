"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getEntitlements } from "@/lib/billing/plans";
import {
  RADAR_CATEGORIES,
  RADAR_CATEGORY_LABELS,
  RadarBriefingRecord,
  RadarCategory,
  RadarSignalRecord,
} from "@/lib/radar/types";

interface OrgOption {
  id: string;
  name: string;
  planTier: string;
}

export function RadarClient({
  signals,
  organizations,
  initialBriefings,
  isAuthenticated,
}: {
  signals: RadarSignalRecord[];
  organizations: OrgOption[];
  initialBriefings: RadarBriefingRecord[];
  isAuthenticated: boolean;
}) {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<RadarCategory | "all">("all");
  const [selectedOrgId, setSelectedOrgId] = useState<string>(
    organizations[0]?.id ?? ""
  );
  const [briefings, setBriefings] = useState<RadarBriefingRecord[]>(initialBriefings);
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const filteredSignals =
    selectedCategory === "all"
      ? signals
      : signals.filter((s) => s.category === selectedCategory);

  const selectedOrg = organizations.find((o) => o.id === selectedOrgId);

  async function handleGenerateBriefing() {
    if (!selectedOrgId) return;
    setGenerating(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/radar/briefings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationId: selectedOrgId,
          focusCategory: selectedCategory === "all" ? null : selectedCategory,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to generate briefing.");
        return;
      }
      setBriefings((prev) => [data.briefing, ...prev]);
      router.refresh();
    } catch {
      setErrorMsg("Network error while synthesizing briefing.");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="space-y-12">
      {/* PERSONALIZED ORGANIZATION BRIEFING PANEL */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-6 md:p-8 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold">
              Personalized Intelligence Synthesis
            </p>
            <h2 className="font-serif text-2xl font-semibold">
              Generate Executive Radar Briefing for Your Organization
            </h2>
            <p className="text-sm text-[var(--ink-secondary)]">
              Connects Future of Work signals directly to your company profile
              and latest ORGX diagnostic scores.
            </p>
          </div>
          {!isAuthenticated ? (
            <Link
              href="/auth/sign-up"
              className="px-4 py-2.5 text-sm font-semibold text-white bg-[var(--accent-primary)] rounded-md"
            >
              Sign up to Subscribe
            </Link>
          ) : organizations.length === 0 ? (
            <Link
              href="/onboarding"
              className="px-4 py-2.5 text-sm font-semibold text-white bg-[var(--accent-primary)] rounded-md"
            >
              Create Organization First
            </Link>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <label htmlFor="radar-org-select" className="visually-hidden">
                Select organization
              </label>
              <select
                id="radar-org-select"
                value={selectedOrgId}
                onChange={(e) => setSelectedOrgId(e.target.value)}
                className="px-3 py-2 text-sm border border-[var(--border-strong)] rounded-md bg-white"
              >
                {organizations.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name} ({o.planTier})
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={generating}
                onClick={handleGenerateBriefing}
                className="px-4 py-2.5 text-sm font-semibold text-white bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] rounded-md cursor-pointer disabled:opacity-60"
              >
                {generating ? "Synthesizing..." : "Synthesize Radar Briefing"}
              </button>
            </div>
          )}
        </div>

        {selectedOrg &&
          !getEntitlements(selectedOrg.planTier).canAccessRadarBriefings && (
            <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded px-3 py-2">
              Personalized Radar Briefings require an{" "}
              <strong>ORGX Intelligence ($299/mo)</strong> or{" "}
              <strong>Transformation / Partner</strong> subscription.{" "}
              <Link href="/dashboard" className="underline font-semibold">
                Upgrade in Dashboard →
              </Link>
            </p>
          )}

        {errorMsg && (
          <p
            role="alert"
            className="text-sm text-red-800 bg-red-50 border border-red-200 rounded px-3.5 py-2"
          >
            {errorMsg}
          </p>
        )}

        {briefings.length > 0 && (
          <div className="space-y-4 pt-3 border-t border-[var(--border-hairline)]">
            <h3 className="font-semibold text-sm uppercase font-mono text-[var(--ink-muted)]">
              Recent Organization Briefings
            </h3>
            {briefings.map((b) => (
              <article
                key={b.id}
                className="bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-lg p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-serif text-lg font-semibold">{b.title}</h4>
                  <span className="font-mono text-xs text-[var(--ink-muted)]">
                    {b.modelVersion} · {new Date(b.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm text-[var(--ink-secondary)]">
                  {b.executiveSynthesis}
                </p>
                <div className="grid gap-3 md:grid-cols-2 pt-2">
                  <div>
                    <p className="font-mono text-xs uppercase text-[var(--ink-muted)] mb-1">
                      Strategic Implications
                    </p>
                    <ul className="space-y-1.5 text-xs text-[var(--ink-secondary)]">
                      {b.strategicImplications.map((imp, i) => (
                        <li key={i}>
                          <strong className="text-[var(--ink-primary)]">
                            [{imp.epistemicStatus.toUpperCase()}] {imp.theme}:
                          </strong>{" "}
                          {imp.implication}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="font-mono text-xs uppercase text-[var(--ink-muted)] mb-1">
                      Recommended Experiments
                    </p>
                    <ul className="space-y-1.5 text-xs text-[var(--ink-secondary)]">
                      {b.recommendedExperiments.map((exp, i) => (
                        <li key={i}>
                          <strong className="text-[var(--ink-primary)]">
                            [{exp.horizon.replace("_", "-")}] {exp.title}:
                          </strong>{" "}
                          {exp.expectedOutcome}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* FORESIGHT SIGNAL FEED */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-serif text-2xl font-semibold">
            Strategic Foresight Signal Feed ({filteredSignals.length})
          </h2>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter signals by domain">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                selectedCategory === "all"
                  ? "bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]"
                  : "bg-white text-[var(--ink-secondary)] border-[var(--border-strong)]"
              }`}
            >
              All Domains
            </button>
            {RADAR_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]"
                    : "bg-white text-[var(--ink-secondary)] border-[var(--border-strong)]"
                }`}
              >
                {RADAR_CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredSignals.map((sig) => (
            <article
              key={sig.id}
              className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg p-5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                  <span className="px-2 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--accent-primary)]">
                    {RADAR_CATEGORY_LABELS[sig.category]}
                  </span>
                  <span className="text-[var(--ink-muted)]">
                    Relevance {sig.relevanceScore}/100
                  </span>
                </div>
                <h3 className="font-serif text-lg font-semibold leading-snug">
                  {sig.title}
                </h3>
                <p className="text-xs text-[var(--ink-secondary)]">
                  {sig.signalSummary}
                </p>
              </div>
              <div className="pt-3 border-t border-[var(--border-hairline)] space-y-1.5">
                <p className="text-xs text-[var(--ink-primary)]">
                  <strong>Leader Implication:</strong> {sig.leaderImplications}
                </p>
                <p className="font-mono text-[11px] text-[var(--ink-muted)]">
                  Epistemic: {sig.epistemicStatus.toUpperCase()} · {sig.sourceLabel}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
