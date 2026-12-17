import { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description:
    "Born global, AI-native organizational intelligence built on complex adaptive systems thinking.",
};

export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto px-5 py-16 space-y-8">
      <header className="space-y-4">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold">
          About ORGX
        </p>
        <h1 className="font-serif text-4xl font-semibold leading-tight">
          Organizations are complex adaptive systems, not static reporting hierarchies.
        </h1>
      </header>

      <div className="space-y-5 text-[var(--ink-secondary)] leading-relaxed">
        <p>
          Most scaling enterprises lose velocity not because talent degrades,
          but because their internal architecture fails Ashby&apos;s Law of
          Requisite Variety: coordination demand accelerates exponentially while
          their operating model clings to mechanistic reflexes—adding management
          layers, multiplying alignment rituals, and routing reversible
          decisions back through the founder.
        </p>
        <p>
          ORGX was engineered as an{" "}
          <strong className="text-[var(--ink-primary)]">
            AI-native, born-global Organizational Intelligence Company
          </strong>{" "}
          to turn organizational design, decision architecture, and human-agent
          transformation into repeatable, evidence-linked software intelligence—without
          traditional consulting latency or opacity.
        </p>
        <h2 className="font-serif text-2xl font-semibold text-[var(--ink-primary)] pt-4">
          Our Intellectual Foundation
        </h2>
        <ul className="list-disc pl-5 space-y-2.5">
          <li>
            <strong className="text-[var(--ink-primary)]">From rigid hierarchies to modular value streams:</strong>{" "}
            minimizing structural coupling and cross-team handoff drag.
          </li>
          <li>
            <strong className="text-[var(--ink-primary)]">From centralized approvals to explicit decision rights:</strong>{" "}
            separating irreversible bets from reversible operational autonomy.
          </li>
          <li>
            <strong className="text-[var(--ink-primary)]">From calendar gridlock to observable flow:</strong>{" "}
            replacing synchronous status supervision with asynchronous clarity.
          </li>
          <li>
            <strong className="text-[var(--ink-primary)]">From human-only execution to governed human-agent systems:</strong>{" "}
            deploying agents on standardized workflows with measurable unit economics and explicit human exception gates.
          </li>
        </ul>
      </div>
    </div>
  );
}
