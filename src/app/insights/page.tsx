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
    readTime: "6 min briefing",
    title: "Why Founder Bottlenecks Survive Written RACI Matrices",
    summary:
      "Formal role charts rarely decompress approval queues when reversible two-way-door decisions lack explicit risk thresholds and escalation budgets.",
    implication:
      "Replace role ambiguity charts with bounded authority tiers and automated decision-latency telemetry.",
  },
  {
    tag: "Coordination Economics",
    readTime: "8 min briefing",
    title: "The Compounding Coordination Tax Between 25 and 100 Employees",
    summary:
      "As headcount crosses ~30 people, cross-functional dependencies grow quadratically—converting senior maker capacity into synchronous alignment overhead.",
    implication:
      "Re-architect reporting lines around loosely coupled value streams before adding a middle-management layer.",
  },
  {
    tag: "Human-Agent Systems",
    readTime: "7 min briefing",
    title: "Do Not Automate Chaos: Process Standardization Before Agent Deployment",
    summary:
      "Deploying autonomous agents onto ambiguous workflows accelerates rework rather than margin expansion. Readiness begins with canonical identifiers and exception gates.",
    implication:
      "Sequence workflow ownership and QA guardrails ahead of high-volume agent autonomy.",
  },
];

export default function InsightsPage() {
  return (
    <div className="max-w-[76rem] mx-auto px-5 py-16 space-y-12">
      <header className="max-w-3xl space-y-4 border-b border-[var(--border-hairline)] pb-8">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold">
          Insights &amp; Research
        </p>
        <h1 className="font-serif text-4xl font-semibold leading-tight text-[var(--ink-primary)]">
          Executive Briefings on Adaptive Organizations &amp; Human-Agent Systems
        </h1>
        <div className="space-y-3 text-base text-[var(--ink-secondary)] leading-relaxed">
          <p>
            Drawing on empirical diagnostics across high-growth software,
            industrial, and professional-service enterprises, ORGX Research
            isolates why coordination velocity breaks down long before headcount
            models predict it—and how leaders rebuild structural flow without
            adding administrative bureaucracy.
          </p>
          <p>
            Each field note below examines one recurring organizational failure
            mode—approval latency, quadratic dependency taxes, and unstandardized
            agent rollouts—translating systems theory into verifiable design
            decisions.
          </p>
        </div>
      </header>

      <div className="grid gap-6 md:grid-cols-3">
        {ESSAYS.map((e) => (
          <article
            key={e.title}
            className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg p-6 flex flex-col justify-between space-y-5"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase">
                <span className="text-[var(--accent-primary)] font-semibold">
                  {e.tag}
                </span>
                <span className="text-[var(--ink-muted)]">{e.readTime}</span>
              </div>
              <h2 className="font-serif text-xl font-semibold leading-snug">
                {e.title}
              </h2>
              <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                {e.summary}
              </p>
            </div>
            <div className="pt-4 border-t border-[var(--border-hairline)]">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)] mb-1">
                Executive Takeaway
              </p>
              <p className="text-xs font-medium text-[var(--ink-primary)] leading-relaxed">
                {e.implication}
              </p>
            </div>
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
