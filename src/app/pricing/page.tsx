import Link from "next/link";
import { Metadata } from "next";
import { COMMERCIAL_TIERS, PLAN_CATALOG } from "@/lib/billing/plans";

export const metadata: Metadata = {
  title: "Pricing & Commercial Ladder",
  description:
    "Full ORGX value-chain product ladder: Free 5-Minute Health Check ($0), Deep Diagnostic ($499), ORGX Intelligence ($299/mo), Transformation ($999/mo), and Partner Licensing.",
};

const COMPLEMENTARY_PRODUCTS = [
  { stage: "Discover", product: "ORGX Free Health Check", price: "$0" },
  { stage: "Diagnose", product: "ORGX Deep Diagnostic", price: "$499 one-time" },
  { stage: "Monitor", product: "Future of Work Radar", price: "Included in Intelligence ($299/mo)" },
  { stage: "Extract Knowledge", product: "Video-to-Intelligence", price: "Included in Intelligence ($299/mo)" },
  { stage: "Prepare AI", product: "AI Readiness Assessment", price: "Included from Deep Diagnostic ($499)" },
  { stage: "Design", product: "AI Organization Designer", price: "Included in Transformation ($999/mo)" },
  { stage: "Simulate", product: "Human-Agent Team & Futures Simulators", price: "Included in Transformation ($999/mo)" },
];

export default function PricingPage() {
  const coreTiers = COMMERCIAL_TIERS.slice(0, 4);
  const partnerTiers = COMMERCIAL_TIERS.slice(4);

  return (
    <div className="max-w-[78rem] mx-auto px-5 py-16 space-y-16">
      <header className="max-w-3xl space-y-4">
        <div className="flex items-center gap-3">
          <span className="inline-block w-8 h-[2px] bg-[#9E1B1B]" aria-hidden="true" />
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9E1B1B]">
            Commercial Architecture &amp; Stripe Licensing
          </p>
        </div>
        <h1 className="font-serif text-4xl font-bold leading-tight text-[#14253A]">
          From Free Health Check to Enterprise Transformation
        </h1>
        <p className="text-[#30343B] leading-relaxed">
          Start with the 5-minute <strong>Free Health Check</strong> ($0),
          purchase a one-time <strong>Deep Diagnostic</strong> ($499), or
          subscribe via Stripe Checkout for ongoing intelligence, operating-model
          redesign, or multi-client partner licensing.
        </p>
      </header>

      {/* Core Customer Ladder */}
      <section className="space-y-6">
        <h2 className="font-serif text-2xl font-bold text-[#14253A]">
          Individual &amp; Enterprise Tiers
        </h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {coreTiers.map((tier) => {
            const plan = PLAN_CATALOG[tier];
            const isPopular = tier === "intelligence";
            return (
              <div
                key={plan.tier}
                className={`p-6 bg-white flex flex-col justify-between rri-editorial-card ${
                  isPopular
                    ? "border-2 border-[#14253A]"
                    : "border border-[#DCD6CA]"
                }`}
              >
                <div className="space-y-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#657B8D]">
                      {plan.tagline}
                    </p>
                    <h3 className="font-serif text-xl font-bold text-[#14253A] mt-1">
                      {plan.name}
                    </h3>
                    <div className="flex items-baseline gap-1.5 mt-2">
                      <span className="font-serif text-3xl font-bold text-[#14253A] tabular-nums">
                        ${plan.priceUsd}
                      </span>
                      <span className="text-xs text-[#657B8D]">
                        {plan.cadenceLabel}
                      </span>
                    </div>
                    <p className="text-xs text-[#30343B] mt-2 leading-relaxed">
                      {plan.description}
                    </p>
                  </div>

                  <ul className="space-y-2 text-xs text-[#30343B] pt-3 border-t border-[#EAE5DA]">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <span className="text-[#14253A] font-bold" aria-hidden="true">
                          ✓
                        </span>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={
                    tier === "free"
                      ? "/health-check"
                      : `/auth/sign-up?plan=${plan.tier}`
                  }
                  className={`mt-6 text-center ${
                    isPopular
                      ? "rri-btn-crimson"
                      : tier === "free"
                      ? "rri-btn-outline"
                      : "rri-btn-primary"
                  }`}
                >
                  {tier === "free" ? "Start 5-Min Check" : `Choose ${plan.name}`}
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* B2B2B Partner Tiers */}
      <section id="partners" className="space-y-6">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9E1B1B]">
            B2B2B Distribution
          </p>
          <h2 className="font-serif text-2xl font-bold text-[#14253A]">
            ORGX Partners — For Advisors, Accelerators &amp; Venture Studios
          </h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {partnerTiers.map((tier) => {
            const plan = PLAN_CATALOG[tier];
            return (
              <div
                key={plan.tier}
                className="p-6 bg-[#FCFBF8] border border-[#DCD6CA] flex flex-col justify-between rri-editorial-card"
              >
                <div className="space-y-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#657B8D]">
                      {plan.tagline}
                    </p>
                    <h3 className="font-serif text-xl font-bold text-[#14253A] mt-1">
                      {plan.name}
                    </h3>
                    <div className="flex items-baseline gap-1.5 mt-2">
                      <span className="font-serif text-3xl font-bold text-[#14253A] tabular-nums">
                        ${plan.priceUsd.toLocaleString("en-US")}
                      </span>
                      <span className="text-xs text-[#657B8D]">
                        {plan.cadenceLabel}
                      </span>
                    </div>
                    <p className="text-xs text-[#30343B] mt-2 leading-relaxed">
                      {plan.description}
                    </p>
                  </div>

                  <ul className="space-y-2 text-xs text-[#30343B] pt-3 border-t border-[#EAE5DA]">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <span className="text-[#14253A] font-bold" aria-hidden="true">
                          ✓
                        </span>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={`/auth/sign-up?plan=${plan.tier}`}
                  className="mt-6 rri-btn-primary text-center"
                >
                  Select {plan.name}
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* Value Chain Allocation Table */}
      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-bold text-[#14253A]">
          Value Chain &amp; Module Allocation
        </h2>
        <div className="overflow-x-auto bg-white border border-[#DCD6CA]">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-[#F6F4EE] border-b border-[#DCD6CA] text-xs uppercase text-[#14253A]">
                <th className="p-4">Journey Stage</th>
                <th className="p-4">Product / Module</th>
                <th className="p-4">Commercial Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE5DA]">
              {COMPLEMENTARY_PRODUCTS.map((row) => (
                <tr key={row.product}>
                  <td className="p-4 font-semibold text-[#9E1B1B]">{row.stage}</td>
                  <td className="p-4 font-medium text-[#14253A]">{row.product}</td>
                  <td className="p-4 text-[#30343B]">{row.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
