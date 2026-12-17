import Link from "next/link";
import { Metadata } from "next";
import { FICTIONAL_SAMPLE_COMPANY } from "@/lib/domain/sample-report";
import {
  DiagnosticDimensionsView,
  FrictionAndBottleneckMap,
  SixDimensionRadar,
  bandStyles,
} from "@/components/DiagnosticCharts";
import { DiagnosticIntelligenceSections } from "@/components/DiagnosticIntelligenceView";

export const metadata: Metadata = {
  title: "Sample Report",
  description:
    "Explore a complete, fictional sample ORGX diagnostic report generated from our deterministic scoring engine.",
};

export default function SampleReportPage() {
  const { label, name, profile, diagnostic } = FICTIONAL_SAMPLE_COMPANY;

  return (
    <div className="max-w-[76rem] mx-auto px-5 py-14 space-y-12">
      <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-sm text-amber-900 flex flex-wrap items-center justify-between gap-3">
        <div>
          <strong>{label}:</strong> This report uses synthetic data for{" "}
          <strong>{name}</strong> to demonstrate ORGX diagnostic structure,
          contradiction detection, and evidence traceability.
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="/api/sample-report/export/pdf"
            className="px-3.5 py-2 text-xs font-semibold text-white bg-[var(--accent-primary)] rounded-md"
          >
            Download Sample PDF
          </a>
          <a
            href="/api/sample-report/export/pptx"
            className="px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] bg-white border border-[var(--border-strong)] rounded-md"
          >
            Download Sample PowerPoint
          </a>
        </div>
      </div>

      <header className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-8 grid gap-8 md:grid-cols-12 items-center">
        <div className="md:col-span-7 space-y-3">
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold">
            Sample Diagnostic Report · {diagnostic.methodologyVersion}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[var(--ink-primary)]">
            {name}
          </h1>
          <p className="text-sm text-[var(--ink-secondary)]">
            {profile.industry} · {profile.headcountBand} employees ·{" "}
            {profile.growthStage} · Model: {profile.operatingModelType}
          </p>
          <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
            Inspect a complete anonymized ORGX Deep Diagnostic specimen below—from
            deterministic six-dimension index computation and structural
            contradiction flags to evidence-linked AI specialist findings and
            downloadable executive boardroom exports (PDF &amp; 15-slide PPTX).
          </p>
          <p className="text-sm text-[var(--ink-primary)] bg-[var(--bg-subtle)] p-3.5 rounded border border-[var(--border-hairline)]">
            <strong>Stated Challenge:</strong> {profile.primaryChallenge}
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
                Coverage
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
              <span className="font-mono font-semibold text-lg text-amber-800">
                {diagnostic.contradictionCount} detected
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
          Six-Dimension Diagnostic Breakdown
        </h2>
        <DiagnosticDimensionsView dimensions={diagnostic.dimensions} />
      </section>

      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-semibold">
          Detected Structural Contradictions
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {diagnostic.contradictions.map((c) => (
            <div
              key={c.id}
              className="bg-amber-50/60 border border-amber-200 rounded-lg p-5 space-y-2"
            >
              <span className="font-mono text-xs uppercase font-semibold text-amber-900">
                {c.severity} tension · {c.questionIds.join(" vs ")}
              </span>
              <p className="text-sm text-[var(--ink-primary)]">
                {c.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-semibold">
          Prioritized Recommendations
        </h2>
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
                    Suggested next action:
                  </strong>{" "}
                  {rec.suggestedNextAction}
                </p>
                <p>
                  <strong className="text-[var(--ink-primary)]">
                    Risks & dependencies:
                  </strong>{" "}
                  {rec.risksAndDependencies}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <DiagnosticIntelligenceSections diagnostic={diagnostic} />

      <section className="bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-lg p-6 space-y-3">
        <h2 className="font-semibold text-sm uppercase tracking-wider font-mono text-[var(--ink-muted)]">
          Methodology & Limitations
        </h2>
        <ul className="list-disc pl-5 text-sm text-[var(--ink-secondary)] space-y-1">
          {diagnostic.limitations.map((lim) => (
            <li key={lim}>{lim}</li>
          ))}
        </ul>
        <p className="text-xs font-mono text-[var(--ink-muted)] pt-2">
          Canonical SHA-256 Checksum: {diagnostic.checksum}
        </p>
      </section>

      <div className="flex justify-center pt-4">
        <Link
          href="/auth/sign-up"
          className="px-6 py-3.5 text-sm font-semibold text-white bg-[var(--accent-primary)] rounded-md"
        >
          Run Your Own Organization X-Ray
        </Link>
      </div>
    </div>
  );
}
