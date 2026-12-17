import Link from "next/link";
import { ArrowRight, CheckCircle2, Compass, Layers, ShieldCheck, Cpu } from "lucide-react";
import { DIMENSION_KEYS, DIMENSION_METADATA } from "@/lib/domain/types";

export default function HomePage() {
  return (
    <div>
      {/* HERO */}
      <section className="max-w-[76rem] mx-auto px-5 pt-16 pb-20 md:pt-24 md:pb-24 border-b border-[var(--border-hairline)]">
        <div className="max-w-3xl space-y-6">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--accent-primary)] font-semibold">
            Organizational Intelligence as a Service
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl md:text-[3.5rem] font-semibold tracking-tight text-[var(--ink-primary)] leading-[1.08]">
            Your company is growing. Is your organization keeping up?
          </h1>
          <p className="text-lg sm:text-xl text-[var(--ink-secondary)] leading-relaxed max-w-2xl">
            <strong className="font-semibold text-[var(--ink-primary)]">
              See what&apos;s broken. Design what comes next.
            </strong>{" "}
            ORGX (Organization X-Ray) transforms how founders diagnose structural
            friction, decision bottlenecks, coordination tax, and human-agent
            automation readiness—without hiring a traditional consultancy.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href="/auth/sign-up"
              className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] rounded-md transition-colors"
            >
              Run Your Organization X-Ray
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              href="/sample-report"
              className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-[var(--ink-primary)] bg-[var(--bg-surface)] border border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] rounded-md transition-colors"
            >
              Explore a Sample Report
            </Link>
          </div>
          <p className="text-xs font-mono text-[var(--ink-muted)] pt-2">
            Self-service diagnostic · ~15–20 minutes · Deterministic scoring +
            evidence-linked intelligence
          </p>
        </div>
      </section>

      {/* PROBLEM & WHO IT'S FOR */}
      <section className="max-w-[76rem] mx-auto px-5 py-16 md:py-20 border-b border-[var(--border-hairline)]">
        <div className="grid gap-12 md:grid-cols-12 items-start">
          <div className="md:col-span-5 space-y-4">
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--ink-muted)]">
              The Growth Inflection Trap
            </p>
            <h2 className="font-serif text-3xl font-semibold text-[var(--ink-primary)] leading-tight">
              Built for 10–200 person startups outgrowing founder-hub coordination.
            </h2>
            <p className="text-[var(--ink-secondary)]">
              When a company scales past its initial team, informal alignment
              breaks. Most organizations react by adding management layers and
              status meetings—compounding bureaucracy instead of flow.
            </p>
          </div>
          <div className="md:col-span-7 grid gap-4 sm:grid-cols-2">
            {[
              {
                title: "Founder Decision Bottlenecks",
                body: "Reversible operational and pricing decisions stall waiting for CEO sign-off.",
              },
              {
                title: "Rising Coordination Tax",
                body: "Calendar gridlock and cross-team handoff delays drain maker capacity.",
              },
              {
                title: "Unclear Ownership & Silos",
                body: "Nominal org charts mask overlapping responsibilities and daily escalations.",
              },
              {
                title: "Blind AI Adoption",
                body: "Ad-hoc chat prompts proliferate while high-ROI core workflows stay manual.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg p-5 space-y-2"
              >
                <h3 className="font-semibold text-[var(--ink-primary)]">
                  {item.title}
                </h3>
                <p className="text-sm text-[var(--ink-secondary)]">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SIX DIMENSIONS */}
      <section className="max-w-[76rem] mx-auto px-5 py-16 md:py-20 border-b border-[var(--border-hairline)]">
        <div className="max-w-2xl space-y-3 mb-10">
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--ink-muted)]">
            Diagnostic Framework · Methodology v1.0.0
          </p>
          <h2 className="font-serif text-3xl font-semibold text-[var(--ink-primary)]">
            Six dimensions of an adaptive human-agent organization
          </h2>
          <p className="text-[var(--ink-secondary)]">
            ORGX models your company as a complex adaptive system—separating
            deterministic measurements from agent-synthesized interpretations.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DIMENSION_KEYS.map((key, idx) => {
            const dim = DIMENSION_METADATA[key];
            return (
              <div
                key={key}
                className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg p-6 space-y-2.5"
              >
                <span className="font-mono text-xs text-[var(--ink-muted)]">
                  0{idx + 1}
                </span>
                <h3 className="font-semibold text-lg text-[var(--ink-primary)]">
                  {dim.label}
                </h3>
                <p className="text-sm text-[var(--ink-secondary)]">
                  {dim.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* WHY DIFFERENT */}
      <section className="max-w-[76rem] mx-auto px-5 py-16 md:py-20 border-b border-[var(--border-hairline)]">
        <div className="grid gap-8 md:grid-cols-4">
          {[
            {
              icon: Compass,
              title: "Deterministic Scoring",
              desc: "0–100 dimension scores and contradiction flags are calculated in versioned code—never hallucinated by an LLM.",
            },
            {
              icon: Layers,
              title: "Evidence Traceability",
              desc: "Every finding explicitly separates observed fact, analytical inference, and testable hypothesis.",
            },
            {
              icon: Cpu,
              title: "Human-Agent Redesign",
              desc: "Identifies where autonomous agents and workflow automation replace coordination toil without losing governance.",
            },
            {
              icon: ShieldCheck,
              title: "Zero-Consultancy Speed",
              desc: "Self-service onboarding, save/resume diagnostic intake, and canonical outputs ready in minutes.",
            },
          ].map((feat) => (
            <div key={feat.title} className="space-y-3">
              <feat.icon
                className="w-5 h-5 text-[var(--accent-primary)]"
                aria-hidden="true"
              />
              <h3 className="font-semibold text-[var(--ink-primary)]">
                {feat.title}
              </h3>
              <p className="text-sm text-[var(--ink-secondary)]">{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* DELIVERABLES + PRICING PREVIEW */}
      <section className="max-w-[76rem] mx-auto px-5 py-16 md:py-20">
        <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-8 md:p-12 grid gap-10 md:grid-cols-2 items-center">
          <div className="space-y-4">
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)]">
              What You Receive
            </p>
            <h2 className="font-serif text-3xl font-semibold text-[var(--ink-primary)]">
              From raw organizational signals to an executive transformation blueprint
            </h2>
            <ul className="space-y-2.5 text-sm text-[var(--ink-secondary)] pt-2">
              {[
                "Overall Organizational Diagnostic Score & 6-Dimension Maturity Scorecard",
                "Structural Contradiction & Founder Bottleneck Detection",
                "Evidence Coverage & Confidence Indicators (Zero False Precision)",
                "Prioritized Recommendations with Expected Benefit & Risks",
                "Canonical Diagnostic JSON powering Dashboard, PDF & Executive Decks",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-lg p-6 space-y-4">
            <h3 className="font-semibold text-[var(--ink-primary)]">
              Start free or unlock full diagnostics
            </h3>
            <p className="text-sm text-[var(--ink-secondary)]">
              Begin with a free diagnostic preview, run a one-time Explorer
              X-Ray ($49), or subscribe to Pro ($149/month) for ongoing
              organizational telemetry.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/auth/sign-up"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] rounded-md"
              >
                Run Your Organization X-Ray
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center px-5 py-3 text-sm font-semibold text-[var(--ink-primary)] bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-md"
              >
                View Pricing
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
