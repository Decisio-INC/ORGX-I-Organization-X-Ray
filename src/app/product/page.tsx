import Link from "next/link";
import { Metadata } from "next";
import { DIMENSION_KEYS, DIMENSION_METADATA, DimensionKey } from "@/lib/domain/types";
import { IntelligenceSuiteWithModals } from "@/components/ExecutiveExhibits";

export const metadata: Metadata = {
  title: "Organization X-Ray (ORGX)",
  description:
    "Understand your organization. Identify what slows it down. Discover how to design an adaptive, human-agent operating model.",
};

const SERVICE_SIX_COLORS: Record<DimensionKey, string> = {
  structure: "#12151C",
  decision_making: "#6B4E1B",
  collaboration: "#1F4D3F",
  operational_flow: "#2D2638",
  adaptability: "#3B4236",
  ai_readiness: "#4E3620",
};

export default function ProductPage() {
  return (
    <div className="max-w-[78rem] mx-auto px-5 py-16 space-y-16">
      <header className="max-w-3xl space-y-5 border-b border-[#E2DFD6] pb-10">
        <div className="flex items-center gap-3">
          <span className="inline-block w-8 h-[2px] bg-[#A87D2D]" aria-hidden="true" />
          <p className="text-xs font-mono font-semibold uppercase tracking-[0.18em] text-[#8F6822]">
            Flagship Diagnostic · ORGX Organization X-Ray
          </p>
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold tracking-tight text-[#12151C] leading-[1.1]">
          See Inside Your Operating System Before Friction Turns Into Gridlock.
        </h1>
        <div className="space-y-3 text-base text-[#333842] leading-relaxed">
          <p>
            High-growth companies rarely plateau from weak product demand—they
            lose execution speed when informal alignment outlives its useful
            scale. Between 10 and 200 employees, unmapped handoffs, overlapping
            charters, and reversible operational decisions escalating to senior
            leadership quietly tax half of available leadership capacity.
          </p>
          <p>
            The <strong>ORGX Deep Diagnostic ($499 one-time)</strong> converts
            thirty-six to forty-two adaptive executive indicators into a
            versioned Canonical Diagnostic Object—exposing contradictions,
            pinpointing decision latency, and yielding an interactive scorecard,
            a 15–25 page boardroom PDF, and a 15-slide PowerPoint presentation.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/health-check" className="orgx-btn-gold">
            Start Free 5-Min Health Check
          </Link>
          <Link href="/auth/sign-up?plan=deep_diagnostic" className="orgx-btn-primary">
            Commission Deep Diagnostic ($499)
          </Link>
          <Link href="/sample-report" className="orgx-btn-outline">
            Explore a Sample Report
          </Link>
        </div>
      </header>

      <section className="space-y-6">
        <div className="space-y-2 max-w-3xl">
          <p className="text-xs font-mono font-semibold uppercase tracking-widest text-[#8F6822]">
            Diagnostic Service Spectrum
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#12151C]">
            Six Coupled Systems Assessed Under Every X-Ray
          </h2>
          <p className="text-sm text-[#333842] leading-relaxed">
            Organizational bottlenecks never exist in a single team. ORGX
            evaluates structural clarity, decision velocity, collaboration load,
            operational flow, strategic adaptability, and AI agent readiness
            together to isolate cascading root causes.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DIMENSION_KEYS.map((key) => {
            const dim = DIMENSION_METADATA[key];
            return (
              <div
                key={key}
                className="p-6 text-white flex flex-col justify-between min-h-[200px] orgx-card"
                style={{ backgroundColor: SERVICE_SIX_COLORS[key] }}
              >
                <div className="space-y-2">
                  <h3 className="font-serif text-xl font-bold text-white">
                    {dim.label}
                  </h3>
                  <p className="text-sm text-white/85 leading-relaxed">
                    {dim.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section id="suite" className="space-y-6">
        <div className="space-y-2 max-w-3xl">
          <p className="text-xs font-mono font-semibold uppercase tracking-widest text-[#8F6822]">
            Unified Intelligence Architecture
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#12151C]">
            The Full Organizational Intelligence Suite
          </h2>
          <p className="text-sm text-[#333842] leading-relaxed">
            Every diagnostic, foresight radar, AI readiness audit, and financial
            simulator shares one isolated organization profile and entitlement
            ledger. Select any capability below to inspect required inputs,
            analytical methods, and exportable deliverables.
          </p>
        </div>

        <IntelligenceSuiteWithModals />
      </section>
    </div>
  );
}
