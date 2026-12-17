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
  structure: "#14253A",
  decision_making: "#6E1F2A",
  collaboration: "#30343B",
  operational_flow: "#1D3B36",
  adaptability: "#657B8D",
  ai_readiness: "#5C4326",
};

export default function ProductPage() {
  return (
    <div className="max-w-[78rem] mx-auto px-5 py-16 space-y-16">
      <header className="max-w-3xl space-y-4">
        <div className="flex items-center gap-3">
          <span className="inline-block w-8 h-[2px] bg-[#9E1B1B]" aria-hidden="true" />
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9E1B1B]">
            Flagship Product · ORGX Deep Diagnostic
          </p>
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold tracking-tight text-[#14253A] leading-[1.1]">
          Understand your organization. Identify what slows it down.
        </h1>
        <p className="text-lg text-[#30343B] leading-relaxed">
          ORGX converts structural coupling, decision-right ambiguity,
          operational friction, and automation readiness into an evidence-linked
          diagnostic built for founders and executives scaling from 10 to 200
          people.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/health-check" className="rri-btn-crimson">
            Start Free 5-Min Health Check
          </Link>
          <Link href="/auth/sign-up?plan=deep_diagnostic" className="rri-btn-primary">
            Run Deep Diagnostic ($499)
          </Link>
          <Link href="/sample-report" className="rri-btn-outline">
            Explore a Sample Report
          </Link>
        </div>
      </header>

      <section className="space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#657B8D]">
            Diagnostic Service Spectrum
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#14253A]">
            What ORGX Diagnoses Across Your Operating System
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DIMENSION_KEYS.map((key) => {
            const dim = DIMENSION_METADATA[key];
            return (
              <div
                key={key}
                className="p-6 text-white flex flex-col justify-between min-h-[200px] rri-editorial-card"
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
          <p className="text-xs font-semibold uppercase tracking-widest text-[#9E1B1B]">
            Shared Platform
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#14253A]">
            Organizational Intelligence Suite
          </h2>
          <p className="text-sm text-[#30343B] leading-relaxed">
            Every diagnostic and simulation tool shares one isolated company
            workspace and billing entitlement layer. Click any capability below
            to inspect inputs, deliverables, and tier pricing.
          </p>
        </div>

        <IntelligenceSuiteWithModals />
      </section>
    </div>
  );
}
