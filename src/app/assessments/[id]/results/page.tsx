import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentSession } from "@/lib/auth/session";
import { getEntitlements } from "@/lib/billing/plans";
import {
  getAssessmentForUser,
  getOrganizationPlanTier,
  listAgentRunsForAssessment,
  listReportsForAssessment,
} from "@/lib/db/repository";
import {
  DiagnosticDimensionsView,
  FrictionAndBottleneckMap,
  SixDimensionRadar,
  bandStyles,
} from "@/components/DiagnosticCharts";
import { DiagnosticIntelligenceSections } from "@/components/DiagnosticIntelligenceView";

async function ResultsContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/auth/sign-in");
  }

  const { id } = await params;
  const assessment = getAssessmentForUser(session.userId, id);
  if (!assessment) {
    notFound();
  }

  if (!assessment.canonicalDiagnostic) {
    redirect(`/assessments/${id}`);
  }

  const diagnostic = assessment.canonicalDiagnostic;
  const agentRuns = listAgentRunsForAssessment(session.userId, id);
  const reportHistory = listReportsForAssessment(session.userId, id);
  const planTier = getOrganizationPlanTier(assessment.organizationId);
  const entitlements = getEntitlements(planTier);

  return (
    <div className="max-w-[76rem] mx-auto px-5 py-12 space-y-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard"
          className="text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
        >
          ← Back to Dashboard
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          {entitlements.canExportPdf ? (
            <a
              href={`/api/assessments/${id}/export/pdf`}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] rounded-md"
            >
              Download PDF Report
            </a>
          ) : (
            <Link
              href="/dashboard"
              className="px-3.5 py-2 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-md"
            >
              Unlock PDF ($49 Explorer)
            </Link>
          )}
          {entitlements.canExportPptx ? (
            <a
              href={`/api/assessments/${id}/export/pptx`}
              className="px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] bg-[var(--bg-surface)] border border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] rounded-md"
            >
              Download PowerPoint
            </a>
          ) : (
            <Link
              href="/dashboard"
              className="px-3.5 py-2 text-xs font-semibold text-[var(--ink-secondary)] bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-md"
            >
              Unlock PowerPoint (Pro)
            </Link>
          )}
          <a
            href={`/api/assessments/${id}/export/json`}
            className="px-3.5 py-2 text-xs font-mono text-[var(--ink-secondary)] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-md"
          >
            Canonical JSON
          </a>
        </div>
      </div>

      <header className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-8 grid gap-8 md:grid-cols-12 items-center">
        <div className="md:col-span-7 space-y-2">
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold">
            Organization X-Ray Diagnostic
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold">
            {diagnostic.organizationName}
          </h1>
          <p className="text-sm text-[var(--ink-secondary)]">
            {diagnostic.methodologyLabel}
          </p>
          <p className="text-xs font-mono text-[var(--ink-muted)]">
            Generated {new Date(diagnostic.generatedAt).toLocaleString()}
          </p>
        </div>

        <div className="md:col-span-5 grid grid-cols-2 gap-4">
          <div className="bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-lg p-4">
            <p className="text-xs font-mono uppercase text-[var(--ink-muted)]">
              Overall Score
            </p>
            <p className="font-mono text-4xl font-semibold mt-1">
              {diagnostic.overallScore}
              <span className="text-sm text-[var(--ink-muted)]">/100</span>
            </p>
            <span
              className={`inline-block mt-2 text-xs font-mono font-semibold px-2 py-0.5 rounded border ${bandStyles(
                diagnostic.maturityBand
              )}`}
            >
              {diagnostic.maturityBand}
            </span>
          </div>

          <div className="bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-lg p-4 space-y-2 text-sm">
            <div>
              <span className="text-xs font-mono uppercase text-[var(--ink-muted)] block">
                Evidence Coverage
              </span>
              <span className="font-mono font-semibold text-lg">
                {diagnostic.evidenceCoverage}%
              </span>
            </div>
            <div>
              <span className="text-xs font-mono uppercase text-[var(--ink-muted)] block">
                Confidence
              </span>
              <span className="font-mono font-semibold text-lg">
                {diagnostic.confidenceScore}%
              </span>
            </div>
            <div>
              <span className="text-xs font-mono uppercase text-[var(--ink-muted)] block">
                Contradictions
              </span>
              <span className="font-mono font-semibold text-lg">
                {diagnostic.contradictionCount}
              </span>
            </div>
          </div>
        </div>
      </header>

      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-semibold">
          Visual Diagnostic Profile &amp; Friction Map
        </h2>
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5">
            <SixDimensionRadar dimensions={diagnostic.dimensions} />
          </div>
          <div className="lg:col-span-7">
            <FrictionAndBottleneckMap diagnostic={diagnostic} />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-semibold">
          Six-Dimension Scores
        </h2>
        <DiagnosticDimensionsView dimensions={diagnostic.dimensions} />
      </section>

      {diagnostic.contradictions.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-semibold">
            Structural Contradictions Detected
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {diagnostic.contradictions.map((c) => (
              <div
                key={c.id}
                className="bg-amber-50/70 border border-amber-200 rounded-lg p-5 space-y-1.5"
              >
                <span className="font-mono text-xs uppercase font-semibold text-amber-900">
                  {c.severity} · {c.questionIds.join(" vs ")}
                </span>
                <p className="text-sm text-[var(--ink-primary)]">
                  {c.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-semibold">
          Evidence-Linked Findings
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {diagnostic.findings.map((f) => (
            <div
              key={f.id}
              className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg p-5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs uppercase px-2 py-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
                  Epistemic: {f.epistemicStatus}
                </span>
                <span className="font-mono text-xs text-[var(--ink-muted)]">
                  Confidence: {f.confidence}% · {f.evidenceIds.length} evidence link(s)
                </span>
              </div>
              <h3 className="font-semibold text-[var(--ink-primary)]">
                {f.title}
              </h3>
              <p className="text-sm text-[var(--ink-secondary)]">{f.summary}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-semibold">
          Prioritized Recommendations
        </h2>
        {diagnostic.recommendations.length === 0 ? (
          <p className="text-sm text-[var(--ink-secondary)]">
            All six dimensions scored at or above the Established threshold with
            zero structural contradictions.
          </p>
        ) : (
          <div className="space-y-4">
            {diagnostic.recommendations.map((rec) => (
              <article
                key={rec.id}
                className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg p-6 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-lg font-semibold">{rec.title}</h3>
                  <div className="flex items-center gap-2 font-mono text-xs">
                    <span className="px-2 py-0.5 rounded bg-[var(--accent-primary)] text-white">
                      {rec.priority}
                    </span>
                    <span className="px-2 py-0.5 rounded border border-[var(--border-strong)]">
                      Complexity: {rec.complexity}
                    </span>
                  </div>
                </div>
                <div className="grid gap-3 md:grid-cols-2 text-sm text-[var(--ink-secondary)]">
                  <p>
                    <strong className="text-[var(--ink-primary)]">
                      What is happening:
                    </strong>{" "}
                    {rec.whatIsHappening}
                  </p>
                  <p>
                    <strong className="text-[var(--ink-primary)]">
                      Why it matters:
                    </strong>{" "}
                    {rec.whyItMatters}
                  </p>
                  <p>
                    <strong className="text-[var(--ink-primary)]">
                      Expected benefit:
                    </strong>{" "}
                    {rec.expectedBenefit}
                  </p>
                  <p>
                    <strong className="text-[var(--ink-primary)]">
                      Suggested next action:
                    </strong>{" "}
                    {rec.suggestedNextAction}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <DiagnosticIntelligenceSections
        diagnostic={diagnostic}
        agentRuns={agentRuns}
      />

      {reportHistory.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold">Export History</h2>
          <div className="overflow-x-auto border border-[var(--border-hairline)] rounded-lg bg-[var(--bg-surface)]">
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] text-[var(--ink-muted)] bg-[var(--bg-subtle)]">
                  <th scope="col" className="px-4 py-2.5">Format</th>
                  <th scope="col" className="px-4 py-2.5">Methodology</th>
                  <th scope="col" className="px-4 py-2.5">Checksum</th>
                  <th scope="col" className="px-4 py-2.5">Generated At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {reportHistory.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-2 uppercase">{r.format}</td>
                    <td className="px-4 py-2">v{r.methodologyVersion}</td>
                    <td className="px-4 py-2">{r.checksum.slice(0, 16)}...</td>
                    <td className="px-4 py-2">{new Date(r.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-lg p-6 space-y-2">
        <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)] font-semibold">
          Methodology, Limitations & Canonical Integrity
        </h2>
        <ul className="list-disc pl-5 text-sm text-[var(--ink-secondary)] space-y-1">
          {diagnostic.limitations.map((lim) => (
            <li key={lim}>{lim}</li>
          ))}
        </ul>
        <p className="text-xs font-mono text-[var(--ink-muted)] pt-2">
          Canonical Diagnostic SHA-256 Checksum: {diagnostic.checksum}
        </p>
      </section>
    </div>
  );
}

export default function AssessmentResultsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="max-w-[76rem] mx-auto px-5 py-12 text-sm text-[var(--ink-muted)]">
          Loading diagnostic results...
        </div>
      }
    >
      <ResultsContent params={params} />
    </Suspense>
  );
}
