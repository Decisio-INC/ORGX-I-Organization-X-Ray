import { Metadata } from "next";
import { HealthCheckClient } from "@/components/HealthCheckClient";

export const metadata: Metadata = {
  title: "ORGX Free Health Check — The 5-Minute Organization Check",
  description:
    "Answer 12 quick diagnostic questions across 6 organizational dimensions to receive your preliminary score, top 3 friction signals, and priority recommendation.",
};

export default function HealthCheckPage() {
  return (
    <div className="max-w-[76rem] mx-auto px-5 py-12 sm:py-16 space-y-10">
      <header className="max-w-3xl space-y-4 border-b border-[#E2DFD6] pb-8">
        <div className="flex items-center gap-3">
          <span className="inline-block w-8 h-[2px] bg-[#A87D2D]" aria-hidden="true" />
          <p className="text-xs font-mono font-semibold uppercase tracking-[0.18em] text-[#8F6822]">
            ORGX Free Health Check · $0 Acquisition Baseline
          </p>
        </div>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#12151C] leading-tight">
          The 5-Minute Organization Check
        </h1>
        <div className="space-y-3 text-base text-[#333842] leading-relaxed">
          <p>
            Designed for founders, CEOs, and chief operating officers who need
            an immediate, structured pulse before committing to a full
            diagnostic engagement, this twelve-indicator baseline samples all
            six dimensions of organizational performance in roughly five
            minutes.
          </p>
          <p>
            Once completed, you receive a preliminary maturity score, an
            elevation breakdown highlighting your three sharpest organizational
            friction signals, one high-leverage priority recommendation, and a
            downloadable executive summary—with optional, explicitly separate
            consent for follow-up briefings.
          </p>
        </div>
      </header>

      <HealthCheckClient />
    </div>
  );
}
