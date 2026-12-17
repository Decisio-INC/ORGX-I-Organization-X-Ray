"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import {
  AI_READINESS_QUESTIONS,
  AIReadinessAssessmentRecord,
} from "@/lib/ai-readiness/types";

interface OrgOption {
  id: string;
  name: string;
}

export function AIReadinessClient({
  organizations,
  initialAssessments,
  isAuthenticated,
}: {
  organizations: OrgOption[];
  initialAssessments: AIReadinessAssessmentRecord[];
  isAuthenticated: boolean;
}) {
  const router = useRouter();
  const [organizationId, setOrganizationId] = useState(
    organizations[0]?.id ?? ""
  );
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [coreSystems, setCoreSystems] = useState("");
  const [targetWorkflows, setTargetWorkflows] = useState("");
  const [history, setHistory] =
    useState<AIReadinessAssessmentRecord[]>(initialAssessments);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (Object.keys(answers).length === 0) {
      setError("Please score at least one AI readiness indicator.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/ai-readiness", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationId,
          answers,
          coreSystems,
          targetWorkflows,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to compute AI readiness.");
        return;
      }
      setHistory((prev) => [data.assessment, ...prev]);
      router.refresh();
    } catch {
      setError("Network error while scoring AI readiness.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-8 space-y-4">
        <h2 className="font-serif text-2xl font-semibold">
          Sign in to assess your AI &amp; Agentic Workflow Readiness
        </h2>
        <p className="text-sm text-[var(--ink-secondary)]">
          Measure data/API readiness, workflow standardization, human-agent
          culture, security guardrails, and observability before deploying
          autonomous agents.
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
          Create an organization profile first to run your AI Readiness
          Assessment.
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
      {history.length > 0 && (
        <section className="space-y-5">
          <h2 className="font-serif text-2xl font-semibold">
            Latest AI Readiness Scorecard
          </h2>
          {(() => {
            const latest = history[0];
            return (
              <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-6 md:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
                  <div>
                    <span className="font-mono text-xs uppercase text-[var(--ink-muted)]">
                      Readiness Score · {latest.modelVersion}
                    </span>
                    <div className="flex items-baseline gap-3 mt-1">
                      <span className="font-mono text-4xl font-semibold">
                        {latest.overallReadinessScore}
                        <span className="text-sm text-[var(--ink-muted)]">
                          /100
                        </span>
                      </span>
                      <span className="font-mono text-xs font-semibold px-2.5 py-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border-strong)]">
                        {latest.readinessBand}
                      </span>
                    </div>
                  </div>
                  <span className="font-mono text-xs text-[var(--ink-muted)]">
                    Checksum: {latest.checksum.slice(0, 14)}...
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  {latest.pillarScores.map((p) => (
                    <div
                      key={p.pillarKey}
                      className="bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-lg p-3.5 space-y-1.5"
                    >
                      <p className="text-xs font-semibold leading-snug">
                        {p.label}
                      </p>
                      <p className="font-mono text-xl font-semibold">
                        {p.score}/100
                      </p>
                    </div>
                  ))}
                </div>

                {latest.governanceGaps.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="font-mono text-xs uppercase text-red-800 font-semibold">
                      Detected Adoption Blockers &amp; Governance Gates
                    </h3>
                    <div className="grid gap-3 md:grid-cols-2">
                      {latest.governanceGaps.map((g) => (
                        <div
                          key={g.code}
                          className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-xs space-y-1"
                        >
                          <p className="font-mono font-semibold text-amber-900">
                            [{g.severity.toUpperCase()}] {g.title}
                          </p>
                          <p className="text-[var(--ink-primary)]">
                            {g.remediation}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-lg p-5 space-y-2 text-xs">
                  <h3 className="font-mono uppercase text-[var(--accent-primary)] font-semibold">
                    Recommended Bounded Pilot Blueprint
                  </h3>
                  <p>
                    <strong>First Pilot:</strong>{" "}
                    {latest.pilotBlueprint.recommendedFirstPilot}
                  </p>
                  <p>
                    <strong>Permission Scope:</strong>{" "}
                    {latest.pilotBlueprint.permissionScope}
                  </p>
                  <p>
                    <strong>Human Approval Gate:</strong>{" "}
                    {latest.pilotBlueprint.humanApprovalGate}
                  </p>
                  <p>
                    <strong>14-Day Milestone:</strong>{" "}
                    {latest.pilotBlueprint.day14Milestone} ·{" "}
                    <strong>45-Day Milestone:</strong>{" "}
                    {latest.pilotBlueprint.day45Milestone}
                  </p>
                </div>
              </div>
            );
          })()}
        </section>
      )}

      <section className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-6 md:p-8 space-y-6">
        <h2 id="ai-readiness-heading" className="font-serif text-2xl font-semibold">
          Run AI &amp; Agentic Readiness Assessment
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
          action="/api/ai-readiness"
          aria-labelledby="ai-readiness-heading"
          onSubmit={handleSubmit}
          className="space-y-6"
        >
          <div className="grid gap-5 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="ai-org" className="text-sm font-semibold">
                Organization <span aria-hidden="true">*</span>
              </label>
              <select
                id="ai-org"
                value={organizationId}
                onChange={(e) => setOrganizationId(e.target.value)}
                className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
              >
                {organizations.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ai-systems" className="text-sm font-semibold">
                Core systems (optional)
              </label>
              <input
                id="ai-systems"
                type="text"
                placeholder="e.g., Linear, HubSpot, Postgres"
                value={coreSystems}
                onChange={(e) => setCoreSystems(e.target.value)}
                className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ai-workflows" className="text-sm font-semibold">
                Target workflows for AI (optional)
              </label>
              <input
                id="ai-workflows"
                type="text"
                placeholder="e.g., support triage, weekly KPI briefs"
                value={targetWorkflows}
                onChange={(e) => setTargetWorkflows(e.target.value)}
                className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
              />
            </div>
          </div>

          <div className="space-y-5">
            {AI_READINESS_QUESTIONS.map((q, idx) => (
              <fieldset
                key={q.id}
                className="border border-[var(--border-hairline)] rounded-lg p-5 space-y-3 bg-[var(--bg-canvas)]"
              >
                <legend className="text-sm font-semibold text-[var(--ink-primary)] px-1">
                  {idx + 1}. {q.prompt}
                </legend>
                <div className="grid gap-2 sm:grid-cols-5">
                  {([1, 2, 3, 4, 5] as const).map((val) => {
                    const inputId = `${q.id}_r_${val}`;
                    return (
                      <label
                        key={val}
                        htmlFor={inputId}
                        className={`flex items-start gap-2 p-2.5 rounded border text-xs cursor-pointer ${
                          answers[q.id] === val
                            ? "border-[var(--accent-primary)] bg-blue-50/40 font-medium"
                            : "border-[var(--border-hairline)] bg-white"
                        }`}
                      >
                        <input
                          id={inputId}
                          type="radio"
                          name={q.id}
                          value={val}
                          checked={answers[q.id] === val}
                          onChange={() =>
                            setAnswers((prev) => ({ ...prev, [q.id]: val }))
                          }
                          className="mt-0.5 accent-[var(--accent-primary)]"
                        />
                        <span>
                          <strong className="font-mono">{val}.</strong>{" "}
                          {q.scaleLabels[val]}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="min-h-[48px] px-6 py-3 text-sm font-semibold text-white bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] rounded-md cursor-pointer disabled:opacity-60"
          >
            {submitting
              ? "Computing AI Readiness..."
              : "Compute AI Readiness & Pilot Blueprint"}
          </button>
        </form>
      </section>
    </div>
  );
}
