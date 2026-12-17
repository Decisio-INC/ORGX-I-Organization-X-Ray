import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Cpu,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { DIMENSION_KEYS, DIMENSION_METADATA } from "@/lib/domain/types";
import { IntelligenceSuiteWithModals } from "@/components/ExecutiveExhibits";

export default function HomePage() {
  return (
    <div>
      {/* EDITORIAL HBR / MCKINSEY HERO */}
      <section className="bg-[var(--bg-surface)] border-b border-[var(--border-hairline)]">
        <div className="max-w-[76rem] mx-auto px-5 py-16 md:py-24 grid gap-12 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 space-y-6">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--brand-blue)] font-semibold">
              Organizational Intelligence as a Service
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl md:text-[3.4rem] font-semibold tracking-tight text-[var(--ink-primary)] leading-[1.08]">
              Your company is growing. Is your organization keeping up?
            </h1>
            <p className="text-lg sm:text-xl text-[var(--ink-secondary)] leading-relaxed max-w-2xl">
              <strong className="font-semibold text-[var(--ink-primary)]">
                See what&apos;s broken. Design what comes next.
              </strong>{" "}
              ORGX (Organization X-Ray) pinpoints exactly where approval queues
              stall velocity, silos inflate coordination cost, and bounded AI
              agents deliver audited payback—in an 18-minute self-service
              diagnostic.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/auth/sign-up"
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[var(--brand-blue)] hover:bg-[var(--brand-blue-hover)] rounded-md transition-colors"
              >
                Run Your Organization X-Ray
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                href="/sample-report"
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-[var(--ink-primary)] bg-[var(--bg-canvas)] border border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] rounded-md transition-colors"
              >
                Explore a Sample Report
              </Link>
            </div>
            <p className="text-xs font-mono text-[var(--ink-muted)] pt-1">
              Self-service intake · ~18 minutes · Deterministic 0–100 scoring ·
              Board-ready PDF &amp; PPTX
            </p>
          </div>

          {/* Crisp Editorial Executive Summary Card */}
          <aside className="lg:col-span-5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] border-t-3 border-t-[var(--brand-blue)] rounded-lg p-7 space-y-5">
            <div className="border-b border-[var(--border-hairline)] pb-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-[var(--brand-blue)] font-semibold">
                Executive Brief · Output Specification
              </p>
              <h2 className="font-serif text-xl font-semibold text-[var(--ink-primary)] mt-1">
                What an Organization X-Ray Delivers
              </h2>
            </div>

            <dl className="space-y-3.5 text-sm">
              <div className="flex justify-between gap-4 border-b border-[var(--border-hairline)] pb-2.5">
                <dt className="text-[var(--ink-secondary)]">Scoring Architecture</dt>
                <dd className="font-mono font-semibold text-[var(--ink-primary)] tabular-nums">
                  Deterministic 0–100
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-[var(--border-hairline)] pb-2.5">
                <dt className="text-[var(--ink-secondary)]">Diagnostic Coverage</dt>
                <dd className="font-mono font-semibold text-[var(--ink-primary)] tabular-nums">
                  6 Core Dimensions
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-[var(--border-hairline)] pb-2.5">
                <dt className="text-[var(--ink-secondary)]">Epistemic Standard</dt>
                <dd className="font-mono font-semibold text-[var(--brand-blue)]">
                  Fact · Inference · Hypothesis
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--ink-secondary)]">Canonical Artifacts</dt>
                <dd className="font-mono font-semibold text-[var(--ink-primary)]">
                  Dashboard · PDF · 15-Slide PPTX
                </dd>
              </div>
            </dl>

            <div className="pt-2">
              <Link
                href="/sample-report"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-blue)] hover:underline"
              >
                Inspect full Sample Diagnostic Report →
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* PROBLEM & WHO IT'S FOR */}
      <section className="max-w-[76rem] mx-auto px-5 py-16 md:py-20 border-b border-[var(--border-hairline)]">
        <div className="grid gap-12 md:grid-cols-12 items-start">
          <div className="md:col-span-5 space-y-4">
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--brand-blue)] font-semibold">
              The Scale-Up Inflection Trap
            </p>
            <h2 className="font-serif text-3xl font-semibold text-[var(--ink-primary)] leading-tight">
              Built for 10–200 person organizations outgrowing founder-hub coordination.
            </h2>
            <p className="text-[var(--ink-secondary)] leading-relaxed">
              Between early alignment and institutional scale, informal cohesion
              decays faster than structure adapts. Most leadership teams respond
              with mechanistic reflexes—adding management layers and recurring
              status reviews that compound bureaucracy instead of throughput.
            </p>
          </div>
          <div className="md:col-span-7 grid gap-4 sm:grid-cols-2">
            {[
              {
                title: "Decision Latency & Founder Drag",
                body: "Reversible pricing, hiring, and product choices queue behind executive sign-off for lack of explicit authority thresholds.",
              },
              {
                title: "Compounding Coordination Tax",
                body: "Calendar fragmentation and cross-functional handoffs absorb senior maker capacity before execution begins.",
              },
              {
                title: "Nominal vs. Real Accountability",
                body: "Written org charts obscure parallel escalation paths, duplicate ownership, and chronic rework across squads.",
              },
              {
                title: "Unstructured AI Proliferation",
                body: "Ad-hoc individual prompting grows while core operational bottlenecks remain manual, unstandardized, and ungoverned.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] border-l-3 border-l-[var(--brand-blue)] rounded-lg p-6 space-y-2"
              >
                <h3 className="font-semibold text-[var(--ink-primary)]">
                  {item.title}
                </h3>
                <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SIX DIMENSIONS */}
      <section className="bg-[var(--bg-surface)] border-b border-[var(--border-hairline)]">
        <div className="max-w-[76rem] mx-auto px-5 py-16 md:py-20">
          <div className="max-w-2xl space-y-3 mb-10">
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--brand-blue)] font-semibold">
              Diagnostic Framework · Methodology v1.0.0
            </p>
            <h2 className="font-serif text-3xl font-semibold text-[var(--ink-primary)]">
              Six dimensions of an adaptive human-agent operating model
            </h2>
            <p className="text-[var(--ink-secondary)] leading-relaxed">
              ORGX models the enterprise as a complex adaptive system—separating
              reproducible quantitative rules from bounded specialist-agent
              synthesis.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {DIMENSION_KEYS.map((key, idx) => {
              const dim = DIMENSION_METADATA[key];
              return (
                <div
                  key={key}
                  className="bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-lg p-6 space-y-2.5"
                >
                  <span className="font-mono text-xs text-[var(--brand-blue)] font-semibold">
                    0{idx + 1}
                  </span>
                  <h3 className="font-semibold text-lg text-[var(--ink-primary)]">
                    {dim.label}
                  </h3>
                  <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                    {dim.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8-MODULE INTELLIGENCE SUITE WITH INTERACTIVE FEATURE MODALS */}
      <section className="max-w-[76rem] mx-auto px-5 py-16 md:py-20 border-b border-[var(--border-hairline)]">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--brand-blue)] font-semibold">
              Shared Intelligence Architecture
            </p>
            <h2 className="font-serif text-3xl font-semibold text-[var(--ink-primary)]">
              Eight integrated modules—click any capability to inspect specifications
            </h2>
          </div>
          <Link
            href="/product#suite"
            className="text-sm font-semibold text-[var(--brand-blue)] hover:underline"
          >
            Inspect product overview →
          </Link>
        </div>

        <IntelligenceSuiteWithModals />
      </section>

      {/* WHY DIFFERENT */}
      <section className="bg-[var(--bg-surface)] border-b border-[var(--border-hairline)]">
        <div className="max-w-[76rem] mx-auto px-5 py-16 md:py-20">
          <div className="grid gap-8 md:grid-cols-4">
            {[
              {
                icon: Compass,
                title: "Deterministic Scoring",
                desc: "0–100 dimension indices, maturity bands, and contradiction flags are computed in versioned rules—never fabricated by an LLM.",
              },
              {
                icon: Layers,
                title: "Epistemic Traceability",
                desc: "Every analytical finding explicitly separates observed fact, structural inference, and testable managerial hypothesis.",
              },
              {
                icon: Cpu,
                title: "Human-Agent Architecture",
                desc: "Pinpoints high-leverage workflows where bounded agents replace coordination toil without eroding accountability.",
              },
              {
                icon: ShieldCheck,
                title: "Boardroom Deliverables",
                desc: "One SHA-256 checksummed canonical diagnostic object synchronizes your live dashboard, PDF briefing, and PPTX deck.",
              },
            ].map((feat) => (
              <div
                key={feat.title}
                className="bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-lg p-6 space-y-3"
              >
                <feat.icon
                  className="w-5 h-5 text-[var(--brand-blue)]"
                  aria-hidden="true"
                />
                <h3 className="font-semibold text-[var(--ink-primary)]">
                  {feat.title}
                </h3>
                <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                  {feat.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DELIVERABLES + PRICING PREVIEW */}
      <section className="max-w-[76rem] mx-auto px-5 py-16 md:py-20">
        <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-8 md:p-12 grid gap-10 md:grid-cols-2 items-center">
          <div className="space-y-4">
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--brand-blue)] font-semibold">
              Executive Deliverables
            </p>
            <h2 className="font-serif text-3xl font-semibold text-[var(--ink-primary)]">
              From diagnostic telemetry to a sequenced 30/60/90-day transformation roadmap
            </h2>
            <ul className="space-y-2.5 text-sm text-[var(--ink-secondary)] pt-2">
              {[
                "Overall Organizational Health Index & 6-Dimension Maturity Scorecard",
                "Structural Contradiction Matrix & Founder Decision-Bottleneck Map",
                "Explicit Evidence Coverage & Confidence Indicators (Zero False Precision)",
                "Prioritized Interventions with Expected Impact, Complexity & Governance Risks",
                "Canonical Diagnostic JSON synchronizing Interactive Dashboard, PDF & PPTX",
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

          <div className="bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-lg p-7 space-y-4">
            <p className="font-mono text-[11px] uppercase tracking-widest text-[var(--brand-blue)] font-semibold">
              Self-Service Engagement Model
            </p>
            <h3 className="font-serif text-2xl font-semibold text-[var(--ink-primary)]">
              Structured like an advisory practice, delivered as software
            </h3>
            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
              Initiate a complimentary preview, commission a one-time Explorer
              X-Ray (<span className="font-mono font-semibold text-[var(--ink-primary)] tabular-nums">$49</span>),
              or activate Pro (<span className="font-mono font-semibold text-[var(--ink-primary)] tabular-nums">$149/month</span>)
              for longitudinal re-assessments, PowerPoint executive decks, and
              full intelligence-suite access.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/auth/sign-up"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[var(--brand-blue)] hover:bg-[var(--brand-blue-hover)] rounded-md transition-colors"
              >
                Run Your Organization X-Ray
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center px-5 py-3 text-sm font-semibold text-[var(--ink-primary)] bg-[var(--bg-surface)] border border-[var(--border-strong)] hover:bg-[var(--bg-canvas)] rounded-md transition-colors"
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
