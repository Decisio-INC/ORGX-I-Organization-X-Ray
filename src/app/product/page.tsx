import Link from "next/link";
import { Metadata } from "next";
import { DIMENSION_KEYS, DIMENSION_METADATA } from "@/lib/domain/types";
import { IntelligenceSuiteWithModals } from "@/components/ExecutiveExhibits";

export const metadata: Metadata = {
  title: "Organization X-Ray (ORGX)",
  description:
    "Understand your organization. Identify what slows it down. Discover how to design an adaptive, human-agent operating model.",
};

export default function ProductPage() {
  return (
    <div className="max-w-[76rem] mx-auto px-5 py-16 space-y-16">
      <header className="max-w-3xl space-y-4">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--brand-blue)] font-semibold">
          Flagship Product · ORGX
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight text-[var(--ink-primary)] leading-[1.1]">
          Understand your organization. Identify what slows it down.
        </h1>
        <p className="text-lg text-[var(--ink-secondary)] leading-relaxed">
          ORGX converts structural coupling, decision-right ambiguity,
          operational friction, and automation readiness into an evidence-linked
          diagnostic built for founders and executives scaling from 10 to 200
          people.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/auth/sign-up"
            className="px-5 py-3 text-sm font-semibold text-white bg-[var(--brand-blue)] hover:bg-[var(--brand-blue-hover)] rounded-md transition-colors"
          >
            Run Your Organization X-Ray
          </Link>
          <Link
            href="/sample-report"
            className="px-5 py-3 text-sm font-semibold text-[var(--ink-primary)] bg-[var(--bg-surface)] border border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] rounded-md transition-colors"
          >
            Explore a Sample Report
          </Link>
        </div>
      </header>

      <section className="space-y-6">
        <div className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--brand-blue)] font-semibold">
            Diagnostic Taxonomy
          </p>
          <h2 className="font-serif text-2xl font-semibold">
            What ORGX Diagnoses Across Your Operating System
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {DIMENSION_KEYS.map((key, idx) => {
            const dim = DIMENSION_METADATA[key];
            return (
              <div
                key={key}
                className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] border-l-3 border-l-[var(--brand-blue)] rounded-lg p-6 space-y-2"
              >
                <span className="font-mono text-xs text-[var(--brand-blue)] font-semibold">
                  0{idx + 1}
                </span>
                <h3 className="font-semibold text-lg">{dim.label}</h3>
                <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                  {dim.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section id="suite" className="space-y-6">
        <div className="space-y-2 max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--brand-blue)] font-semibold">
            Canonical Schema v1.1.0
          </p>
          <h2 className="font-serif text-2xl font-semibold">
            Shared Organizational Intelligence Engine
          </h2>
          <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
            ORGX anchors an 8-module suite sharing the same tenant isolation,
            evidence ledger, and bounded specialist-agent runtime. Click any
            module below to inspect inputs, deterministic safeguards, and
            outputs.
          </p>
        </div>

        <IntelligenceSuiteWithModals />
      </section>
    </div>
  );
}
