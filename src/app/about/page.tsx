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
        <h1 className="font-serif text-4xl font-semibold">
          Organizations are complex adaptive systems, not static org charts.
        </h1>
      </header>

      <div className="space-y-5 text-[var(--ink-secondary)] leading-relaxed">
        <p>
          Most growing companies fail to scale smoothly because they respond to
          coordination complexity with 20th-century mechanistic reflexes:
          adding management layers, multiplying status meetings, and routing
          every edge decision back through the founder.
        </p>
        <p>
          ORGX was created as an{" "}
          <strong className="text-[var(--ink-primary)]">
            AI-native, born-global Organizational Intelligence Company
          </strong>{" "}
          to make deep operating-model diagnostics accessible without
          months-long consulting engagements.
        </p>
        <h2 className="font-serif text-2xl font-semibold text-[var(--ink-primary)] pt-4">
          Our Intellectual Foundation
        </h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>From rigid hierarchies to flatter, modular value streams.</li>
          <li>From centralized approvals to explicit distributed decision rights.</li>
          <li>From synchronous calendar gridlock to high-bandwidth async flow.</li>
          <li>From human-only execution to well-governed human-agent teams.</li>
        </ul>
      </div>
    </div>
  );
}
