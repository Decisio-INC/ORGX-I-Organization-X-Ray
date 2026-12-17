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
      <header className="max-w-3xl space-y-3">
        <div className="flex items-center gap-3">
          <span className="inline-block w-8 h-[2px] bg-[#9E1B1B]" aria-hidden="true" />
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9E1B1B]">
            ORGX Free Health Check · $0
          </p>
        </div>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#14253A] leading-tight">
          The 5-Minute Organization Check
        </h1>
        <p className="text-base text-[#30343B] leading-relaxed">
          Identify early organizational bottlenecks across six dimensions, get
          your preliminary health score, surface your top three friction
          signals, and receive an immediate priority recommendation.
        </p>
      </header>

      <HealthCheckClient />
    </div>
  );
}
