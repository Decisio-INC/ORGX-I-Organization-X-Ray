import Link from "next/link";
import { Metadata } from "next";
import { DIMENSION_KEYS, DIMENSION_METADATA } from "@/lib/domain/types";
import { OrgInteractiveMap } from "@/components/OrgInteractiveMap";

export const metadata: Metadata = {
  title: "Organization X-Ray (ORGX)",
  description:
    "Understand your organization. Identify what slows it down. Discover how to design an adaptive, human-agent operating model.",
};

const ALL_MODULES = [
  { code: "01", name: "ORGX — Organization X-Ray", href: "/auth/sign-up", role: "Core 6-dimension diagnostic & 30/60/90-day roadmap" },
  { code: "02", name: "Future of Work Radar", href: "/radar", role: "Continuous strategic foresight & operating-model signals" },
  { code: "03", name: "Video-to-Intelligence", href: "/media-intelligence", role: "Rights-verified executive media synthesis & exports" },
  { code: "04", name: "AI Readiness Audit", href: "/ai-readiness", role: "Five-pillar governance, blocker detection & pilot design" },
  { code: "05", name: "AI Organization Designer", href: "/org-designer", role: "Target organizational topologies & decision-right shifts" },
  { code: "06", name: "Human-Agent Team Simulator", href: "/team-simulator", role: "Throughput, supervision ratios & bottleneck modeling" },
  { code: "07", name: "AI Automation ROI Calculator", href: "/roi-calculator", role: "Sensitivity analysis, payback period & failure-cost checks" },
  { code: "08", name: "Strategic Futures Simulator", href: "/futures-simulator", role: "Scenario forecasting across macro, competitive & AI regimes" },
];

export default function ProductPage() {
  return (
    <div>
      {/* Executive Navy Product Hero + Live Map */}
      <section className="exec-hero-bg text-white border-b border-sky-200/15">
        <div className="max-w-[76rem] mx-auto px-5 py-16 space-y-10">
          <header className="max-w-3xl space-y-4">
            <p className="font-mono text-xs uppercase tracking-widest text-sky-300 font-semibold">
              Flagship Product · ORGX
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight text-white leading-[1.08]">
              Understand your organization. Identify what slows it down.
            </h1>
            <p className="text-lg text-slate-200 leading-relaxed">
              ORGX converts structural coupling, decision-right ambiguity,
              operational friction, and automation readiness into an
              evidence-linked diagnostic built for founders and executives
              scaling from 10 to 200 people.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/auth/sign-up"
                className="px-5 py-3 text-sm font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-md transition-colors"
              >
                Run Your Organization X-Ray
              </Link>
              <Link
                href="/sample-report"
                className="px-5 py-3 text-sm font-semibold text-white bg-white/10 hover:bg-white/15 border border-sky-200/30 rounded-md transition-colors"
              >
                Explore a Sample Report
              </Link>
            </div>
          </header>

          <OrgInteractiveMap />
        </div>
      </section>

      <div className="max-w-[76rem] mx-auto px-5 py-16 space-y-16">
        <section className="space-y-6">
          <div className="space-y-2">
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold">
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
                  className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] border-l-4 border-l-[var(--accent-primary)] rounded-lg p-6 space-y-2"
                >
                  <span className="font-mono text-xs text-[var(--accent-primary)] font-semibold">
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

        <section
          id="suite"
          className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-8 space-y-6"
        >
          <div className="space-y-2 max-w-3xl">
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold">
              Canonical Schema v1.1.0
            </p>
            <h2 className="font-serif text-2xl font-semibold">
              Shared Organizational Intelligence Engine
            </h2>
            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
              ORGX anchors an 8-module suite sharing the same tenant isolation,
              evidence ledger, and bounded specialist-agent runtime—so insights
              flow seamlessly from baseline diagnosis to operating-model design
              and scenario stress testing.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {ALL_MODULES.map((m) => (
              <Link
                key={m.code}
                href={m.href}
                className="block p-4 rounded-lg border border-[var(--border-hairline)] hover:border-[var(--accent-primary)] bg-[var(--bg-canvas)] transition-colors space-y-1.5"
              >
                <span className="font-mono text-[11px] font-semibold text-[var(--accent-primary)]">
                  MODULE {m.code}
                </span>
                <h3 className="font-semibold text-sm text-[var(--ink-primary)]">
                  {m.name}
                </h3>
                <p className="text-xs text-[var(--ink-secondary)] leading-snug">
                  {m.role}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
