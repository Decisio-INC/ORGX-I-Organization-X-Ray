import Link from "next/link";
import { Metadata } from "next";
import { DIMENSION_KEYS, DIMENSION_METADATA } from "@/lib/domain/types";

export const metadata: Metadata = {
  title: "Organization X-Ray (ORGX)",
  description:
    "Understand your organization. Identify what slows it down. Discover how to make it work better.",
};

export default function ProductPage() {
  return (
    <div className="max-w-[76rem] mx-auto px-5 py-16 space-y-16">
      <header className="max-w-3xl space-y-4">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold">
          Flagship Product · ORGX
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight text-[var(--ink-primary)]">
          Understand your organization. Identify what slows it down.
        </h1>
        <p className="text-lg text-[var(--ink-secondary)]">
          ORGX translates structural, decision-making, operational, and AI
          readiness signals into an evidence-linked diagnostic built for
          founders and executives scaling from 10 to 200 people.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/auth/sign-up"
            className="px-5 py-3 text-sm font-semibold text-white bg-[var(--accent-primary)] rounded-md"
          >
            Run Your Organization X-Ray
          </Link>
          <Link
            href="/sample-report"
            className="px-5 py-3 text-sm font-semibold text-[var(--ink-primary)] bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-md"
          >
            Explore a Sample Report
          </Link>
        </div>
      </header>

      <section className="space-y-6">
        <h2 className="font-serif text-2xl font-semibold">
          What ORGX Diagnoses
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {DIMENSION_KEYS.map((key) => {
            const dim = DIMENSION_METADATA[key];
            return (
              <div
                key={key}
                className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg p-6 space-y-2"
              >
                <h3 className="font-semibold text-lg">{dim.label}</h3>
                <p className="text-sm text-[var(--ink-secondary)]">
                  {dim.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg p-8 space-y-4">
        <h2 className="font-serif text-2xl font-semibold">
          Shared Intelligence Platform Architecture
        </h2>
        <p className="text-sm text-[var(--ink-secondary)] max-w-3xl">
          ORGX is the first module on our Organizational Intelligence Engine.
          Every assessment produces a versioned Canonical Diagnostic JSON
          object designed to power future modules—including AI Readiness
          Audits, AI Organization Design, and Human-Agent Team Simulation.
        </p>
      </section>
    </div>
  );
}
