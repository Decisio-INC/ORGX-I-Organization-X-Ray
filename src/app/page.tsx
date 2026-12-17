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
import { OrgInteractiveMap } from "@/components/OrgInteractiveMap";

const SUITE_PILLARS = [
  {
    pillar: "I. Diagnose Current State",
    modules: [
      {
        code: "01",
        name: "ORGX — Organization X-Ray",
        href: "/product",
        summary:
          "Baseline 6-dimension diagnostic quantifying structural drag, decision latency, and AI readiness.",
      },
      {
        code: "02",
        name: "Future of Work Radar",
        href: "/radar",
        summary:
          "Continuous strategic foresight tracking emerging agentic operating models and management practices.",
      },
      {
        code: "03",
        name: "Video-to-Intelligence",
        href: "/media-intelligence",
        summary:
          "Converts executive talks, webinars, and briefings into structured organizational takeaways.",
      },
    ],
  },
  {
    pillar: "II. Architect the Operating Model",
    modules: [
      {
        code: "04",
        name: "AI Readiness Audit",
        href: "/ai-readiness",
        summary:
          "Five-pillar evaluation of data hygiene, workflow standardization, governance, and pilot readiness.",
      },
      {
        code: "05",
        name: "AI Organization Designer",
        href: "/org-designer",
        summary:
          "Generates target operating topologies, span-of-control shifts, and explicit decision-right charters.",
      },
      {
        code: "06",
        name: "Human-Agent Team Simulator",
        href: "/team-simulator",
        summary:
          "Stress-tests human-agent supervision ratios, reviewer queues, and escalation throughput.",
      },
    ],
  },
  {
    pillar: "III. Stress-Test Value & Resilience",
    modules: [
      {
        code: "07",
        name: "AI Automation ROI Calculator",
        href: "/roi-calculator",
        summary:
          "Deterministic unit-economics modeling across payback period, sensitivity bands, and risk-adjusted ROI.",
      },
      {
        code: "08",
        name: "Strategic Futures Simulator",
        href: "/futures-simulator",
        summary:
          "Scenario-planning engine testing organizational resilience under macro, competitive, and AI shocks.",
      },
    ],
  },
];

export default function HomePage() {
  return (
    <div>
      {/* EXECUTIVE NAVY HERO + LIVE INTERACTIVE CARTOGRAPHY */}
      <section className="exec-hero-bg text-white border-b border-sky-200/15">
        <div className="max-w-[76rem] mx-auto px-5 pt-14 pb-16 md:pt-20 md:pb-20 space-y-12">
          <div className="grid gap-10 lg:grid-cols-12 items-end">
            <div className="lg:col-span-8 space-y-6">
              <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-sky-300 font-semibold px-3 py-1 rounded-full bg-sky-500/10 border border-sky-400/25">
                Organizational Intelligence as a Service
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl md:text-[3.5rem] font-semibold tracking-tight text-white leading-[1.06]">
                Your company is growing. Is your organization keeping up?
              </h1>
              <p className="text-lg sm:text-xl text-slate-200 leading-relaxed max-w-2xl">
                <strong className="font-semibold text-white">
                  See what&apos;s broken. Design what comes next.
                </strong>{" "}
                ORGX isolates exactly where approvals stall, cross-functional
                silos drain maker capacity, and bounded AI agents deliver audited
                payback—replacing 8-week consulting audits with an 18-minute
                executive X-Ray.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  href="/auth/sign-up"
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-md transition-colors shadow-lg"
                >
                  Run Your Organization X-Ray
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/sample-report"
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-white/10 hover:bg-white/15 border border-sky-200/30 rounded-md transition-colors backdrop-blur-sm"
                >
                  Explore a Sample Report
                </Link>
              </div>
            </div>

            {/* Translucent Blue Executive Spec Panel */}
            <aside className="lg:col-span-4 exec-glass-band rounded-xl p-6 space-y-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-sky-300">
                What Your Executive Team Receives
              </p>
              <dl className="space-y-3 text-sm border-t border-white/15 pt-3">
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-300">Intake & Cadence</dt>
                  <dd className="font-mono font-semibold text-white tabular-nums">
                    ~18 Min · Self-Service
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-300">Scoring Engine</dt>
                  <dd className="font-mono font-semibold text-white tabular-nums">
                    Deterministic 0–100
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-300">Epistemic Rigor</dt>
                  <dd className="font-mono font-semibold text-sky-300">
                    Fact · Inference · Hypothesis
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-300">Board Deliverables</dt>
                  <dd className="font-mono font-semibold text-white">
                    Dashboard · PDF · 15-Slide PPTX
                  </dd>
                </div>
              </dl>
            </aside>
          </div>

          {/* Translucent Blue Executive Diagnostic Banner */}
          <div className="exec-glass-band rounded-xl px-6 py-4 grid gap-4 sm:grid-cols-3 text-sm">
            <div className="border-l-2 border-sky-400 pl-3.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-sky-300">
                01 · Decision Latency Audit
              </p>
              <p className="text-slate-100 mt-0.5">
                Detects reversible approvals bottlenecked on founders despite formal RACI charts.
              </p>
            </div>
            <div className="border-l-2 border-sky-400 pl-3.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-sky-300">
                02 · Coordination Tax Mapping
              </p>
              <p className="text-slate-100 mt-0.5">
                Quantifies maker hours lost to handoff rework, status rituals, and matrix drag.
              </p>
            </div>
            <div className="border-l-2 border-sky-400 pl-3.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-sky-300">
                03 · Human-Agent Blueprint
              </p>
              <p className="text-slate-100 mt-0.5">
                Sequences standardized automation pilots before deploying autonomous agents.
              </p>
            </div>
          </div>

          {/* Live Dynamic Data Visualization & Interactive Organizational Cartography */}
          <OrgInteractiveMap />
        </div>
      </section>

      {/* PROBLEM & WHO IT'S FOR */}
      <section className="max-w-[76rem] mx-auto px-5 py-16 md:py-20 border-b border-[var(--border-hairline)]">
        <div className="grid gap-12 md:grid-cols-12 items-start">
          <div className="md:col-span-5 space-y-4">
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold">
              The Scale-Up Inflection Trap
            </p>
            <h2 className="font-serif text-3xl font-semibold text-[var(--ink-primary)] leading-tight">
              Built for 10–200 person organizations outgrowing founder-hub coordination.
            </h2>
            <p className="text-[var(--ink-secondary)] leading-relaxed">
              Between seed cohesion and institutional scale, informal alignment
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
                className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] border-l-4 border-l-[var(--accent-primary)] rounded-lg p-6 space-y-2 shadow-xs"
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
      <section className="bg-[#091c38] text-white border-b border-sky-200/15">
        <div className="max-w-[76rem] mx-auto px-5 py-16 md:py-20">
          <div className="max-w-2xl space-y-3 mb-10">
            <p className="font-mono text-xs uppercase tracking-widest text-sky-300">
              Diagnostic Framework · Methodology v1.0.0
            </p>
            <h2 className="font-serif text-3xl font-semibold text-white">
              Six dimensions of an adaptive human-agent operating model
            </h2>
            <p className="text-slate-300 leading-relaxed">
              ORGX models the enterprise as a complex adaptive system—separating
              deterministic quantitative scoring from bounded specialist-agent
              synthesis.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {DIMENSION_KEYS.map((key, idx) => {
              const dim = DIMENSION_METADATA[key];
              return (
                <div
                  key={key}
                  className="bg-white/[0.06] backdrop-blur-sm border border-sky-200/15 rounded-lg p-6 space-y-2.5"
                >
                  <span className="font-mono text-xs text-sky-300 font-semibold">
                    DIMENSION 0{idx + 1}
                  </span>
                  <h3 className="font-semibold text-lg text-white">
                    {dim.label}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {dim.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* WHY DIFFERENT */}
      <section className="max-w-[76rem] mx-auto px-5 py-16 md:py-20 border-b border-[var(--border-hairline)]">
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
              className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg p-6 space-y-3"
            >
              <feat.icon
                className="w-5 h-5 text-[var(--accent-primary)]"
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
      </section>

      {/* 8-MODULE INTELLIGENCE SUITE */}
      <section className="max-w-[76rem] mx-auto px-5 py-16 md:py-20 border-b border-[var(--border-hairline)]">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold">
              Modular Platform Architecture
            </p>
            <h2 className="font-serif text-3xl font-semibold text-[var(--ink-primary)]">
              Eight integrated intelligence modules on one shared data model
            </h2>
          </div>
          <Link
            href="/product#suite"
            className="text-sm font-semibold text-[var(--accent-primary)] hover:underline"
          >
            Inspect full architecture →
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {SUITE_PILLARS.map((group) => (
            <div
              key={group.pillar}
              className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] border-t-4 border-t-[var(--accent-primary)] rounded-xl p-6 space-y-4"
            >
              <h3 className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold border-b border-[var(--border-hairline)] pb-3">
                {group.pillar}
              </h3>
              <ul className="space-y-4">
                {group.modules.map((mod) => (
                  <li key={mod.code}>
                    <Link
                      href={mod.href}
                      className="group block space-y-1 no-underline"
                    >
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono text-xs text-[var(--ink-muted)]">
                          {mod.code}
                        </span>
                        <span className="text-sm font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent-primary)] group-hover:underline">
                          {mod.name}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--ink-secondary)] leading-relaxed pl-6">
                        {mod.summary}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* DELIVERABLES + PRICING PREVIEW */}
      <section className="max-w-[76rem] mx-auto px-5 py-16 md:py-20">
        <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-8 md:p-12 grid gap-10 md:grid-cols-2 items-center shadow-xs">
          <div className="space-y-4">
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold">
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

          <div className="bg-[#091c38] text-white rounded-xl p-7 space-y-4 border border-sky-300/20">
            <p className="font-mono text-[11px] uppercase tracking-widest text-sky-300">
              Self-Service Engagement Model
            </p>
            <h3 className="font-serif text-2xl font-semibold text-white">
              Structured like an advisory practice, delivered as software
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Initiate a complimentary preview, commission a one-time Explorer
              X-Ray (<span className="font-mono text-white tabular-nums">$49</span>),
              or activate Pro (<span className="font-mono text-white tabular-nums">$149/month</span>)
              for longitudinal re-assessments, PowerPoint executive decks, and
              full intelligence-suite access.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/auth/sign-up"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-md transition-colors"
              >
                Run Your Organization X-Ray
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center px-5 py-3 text-sm font-semibold text-white bg-white/10 hover:bg-white/15 border border-sky-200/30 rounded-md transition-colors"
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
