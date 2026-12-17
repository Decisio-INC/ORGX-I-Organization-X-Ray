import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Insights & Research",
  description:
    "Briefings on organizational design, decision velocity, and human-agent operating models.",
};

const ESSAYS = [
  {
    tag: "Decision Architecture",
    title: "Why Founder Bottlenecks Survive Written RACI Matrices",
    summary:
      "Formal role charts rarely fix approval queues when two-way door decisions lack explicit risk thresholds.",
  },
  {
    tag: "Coordination Economics",
    title: "The Hidden Meeting Tax Between 25 and 100 Employees",
    summary:
      "How cross-functional coupling turns maker time into synchronous status overhead—and how modular squads restore flow.",
  },
  {
    tag: "Human-Agent Systems",
    title: "Do Not Automate Chaos: Standardizing Before Deploying Agents",
    summary:
      "Why AI readiness depends first on canonical data identifiers, exception boundaries, and clear ownership.",
  },
];

export default function InsightsPage() {
  return (
    <div className="max-w-[76rem] mx-auto px-5 py-16 space-y-10">
      <header className="max-w-2xl space-y-3">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold">
          Insights & Research
        </p>
        <h1 className="font-serif text-4xl font-semibold">
          Future of Work & Adaptive Organization Briefings
        </h1>
        <p className="text-[var(--ink-secondary)]">
          Field notes on organizational complexity, decision velocity, and
          human-agent operating models.
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-3">
        {ESSAYS.map((e) => (
          <article
            key={e.title}
            className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg p-6 space-y-3"
          >
            <span className="font-mono text-xs uppercase text-[var(--accent-primary)]">
              {e.tag}
            </span>
            <h2 className="font-serif text-xl font-semibold leading-snug">
              {e.title}
            </h2>
            <p className="text-sm text-[var(--ink-secondary)]">{e.summary}</p>
          </article>
        ))}
      </div>

      <div className="pt-4">
        <Link
          href="/sample-report"
          className="text-sm font-semibold text-[var(--accent-primary)] hover:underline"
        >
          See how these principles apply in the Sample Report →
        </Link>
      </div>
    </div>
  );
}
