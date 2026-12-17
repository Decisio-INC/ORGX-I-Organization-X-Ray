import { Metadata } from "next";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Frequently asked questions about ORGX methodology, scoring, and privacy.",
};

const FAQS = [
  {
    q: "Are ORGX scores calculated by an AI model?",
    a: "No. All 0–100 dimension scores, maturity bands, evidence coverage percentages, and structural contradiction flags are computed deterministically in versioned TypeScript rules (Methodology v1.0.0). AI agents interpret the evidence and must reference exact evidence items.",
  },
  {
    q: "Are ORGX scores scientifically validated psychometric scores?",
    a: "No. ORGX scores are proprietary organizational diagnostic indicators designed for operational clarity. Every report explicitly displays confidence levels, missing-evidence gaps, and methodological limitations.",
  },
  {
    q: "How long does the Organization X-Ray take?",
    a: "Roughly 15–20 minutes. Your answers auto-save continuously so you can pause and resume at any time.",
  },
  {
    q: "Is our organizational data used to train foundation models?",
    a: "Never without explicit, informed consent. Customer workspaces are strictly isolated per organization.",
  },
  {
    q: "Does ORGX evaluate or rank individual employees?",
    a: "No. ORGX analyzes organizational structure, decision flows, coordination costs, and workflow readiness—never individual employee performance rankings.",
  },
];

export default function FaqPage() {
  return (
    <div className="max-w-3xl mx-auto px-5 py-16 space-y-10">
      <header className="space-y-4 border-b border-[var(--border-hairline)] pb-6">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold">
          FAQ · Epistemic Standards &amp; Governance
        </p>
        <h1 className="font-serif text-4xl font-semibold text-[var(--ink-primary)] leading-tight">
          Methodology, Security &amp; Governance Questions
        </h1>
        <p className="text-base text-[var(--ink-secondary)] leading-relaxed">
          Executives adopting an AI-native diagnostic system need full
          transparency into how scores are calculated, where boundaries are drawn
          between verifiable evidence and strategic inference, and how sensitive
          organizational data is isolated. Below are the principles governing
          every ORGX deployment.
        </p>
      </header>

      <dl className="space-y-6">
        {FAQS.map((item) => (
          <div
            key={item.q}
            className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg p-6 space-y-2"
          >
            <dt className="font-semibold text-lg text-[var(--ink-primary)]">
              {item.q}
            </dt>
            <dd className="text-sm text-[var(--ink-secondary)] leading-relaxed">
              {item.a}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
