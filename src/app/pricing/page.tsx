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
      <header className="max-w-3xl space-y-5 border-b border-[#E2DFD6] pb-10">
        <div className="flex items-center gap-3">
          <span className="inline-block w-8 h-[2px] bg-[#A87D2D]" aria-hidden="true" />
          <p className="text-xs font-mono font-semibold uppercase tracking-[0.18em] text-[#8F6822]">
            Commercial Architecture &amp; Stripe Licensing
          </p>
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold leading-tight text-[#12151C]">
          Transparent Self-Service Tiers — Zero Advisory Retainers Required
        </h1>
        <div className="space-y-3 text-base text-[#333842] leading-relaxed">
          <p>
            Traditional organizational transformation mandates bundle diagnostics,
            slides, and operating-model modeling into opaque multi-quarter
            contracts. ORGX unbundles the entire organizational intelligence
            value chain into self-service tiers calibrated to your stage.
          </p>
          <p>
            Start at zero cost with our five-minute{" "}
            <strong>Free Health Check</strong>, commission an executive{" "}
            <strong>Deep Diagnostic ($499)</strong> when preparing a board
            review or reorganization, or activate recurring intelligence,
            operating-model redesign, and multi-client partner workspaces
            directly via Stripe Checkout.
          </p>
        </div>
      </header>

      {/* Core Customer Ladder */}
      <section className="space-y-6">
        <h2 className="font-serif text-2xl font-bold text-[#12151C]">
          Individual &amp; Enterprise Tiers
        </h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {coreTiers.map((tier) => {
            const plan = PLAN_CATALOG[tier];
            const isPopular = tier === "intelligence";
            return (
              <div
                key={plan.tier}
                className={`p-6 bg-white flex flex-col justify-between orgx-card ${
                  isPopular
                    ? "border-2 border-[#A87D2D] shadow-[0_14px_30px_-10px_rgba(168,125,45,0.18)]"
                    : "border border-[#E2DFD6]"
                }`}
              >
                <div className="space-y-4">
                  <div>
                    <p className="text-[10px] font-mono font-bold uppercase tracking-[0.14em] text-[#5A606B]">
                      {plan.tagline}
                    </p>
                    <h3 className="font-serif text-xl font-bold text-[#12151C] mt-1">
                      {plan.name}
                    </h3>
                    <div className="flex items-baseline gap-1.5 mt-2">
                      <span className="font-serif text-3xl font-bold text-[#12151C] tabular-nums">
                        ${plan.priceUsd}
                      </span>
                      <span className="text-xs text-[#5A606B]">
                        {plan.cadenceLabel}
                      </span>
                    </div>
                    <p className="text-xs text-[#333842] mt-2 leading-relaxed">
                      {plan.description}
                    </p>
                  </div>

                  <ul className="space-y-2 text-xs text-[#333842] pt-3 border-t border-[#E2DFD6]">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <span className="text-[#8F6822] font-bold" aria-hidden="true">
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
                      ? "orgx-btn-gold"
                      : tier === "free"
                      ? "orgx-btn-outline"
                      : "orgx-btn-primary"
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
        <div className="space-y-2 max-w-3xl">
          <p className="text-xs font-mono font-semibold uppercase tracking-[0.16em] text-[#8F6822]">
            B2B2B Distribution &amp; Portfolio Benchmarks
          </p>
          <h2 className="font-serif text-2xl font-bold text-[#12151C]">
            ORGX Partners — For Advisors, Accelerators &amp; Venture Studios
          </h2>
          <p className="text-sm text-[#333842] leading-relaxed">
            Deliver structured organizational diagnostics across every portfolio
            company or advisory mandate from one multi-tenant workspace—complete
            with comparative maturity indices and custom-branded executive exports.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {partnerTiers.map((tier) => {
            const plan = PLAN_CATALOG[tier];
            return (
              <div
                key={plan.tier}
                className="p-6 bg-[#F8F8F5] border border-[#E2DFD6] flex flex-col justify-between orgx-card"
              >
                <div className="space-y-4">
                  <div>
                    <p className="text-[10px] font-mono font-bold uppercase tracking-[0.14em] text-[#5A606B]">
                      {plan.tagline}
                    </p>
                    <h3 className="font-serif text-xl font-bold text-[#12151C] mt-1">
                      {plan.name}
                    </h3>
                    <div className="flex items-baseline gap-1.5 mt-2">
                      <span className="font-serif text-3xl font-bold text-[#12151C] tabular-nums">
                        ${plan.priceUsd.toLocaleString("en-US")}
                      </span>
                      <span className="text-xs text-[#5A606B]">
                        {plan.cadenceLabel}
                      </span>
                    </div>
                    <p className="text-xs text-[#333842] mt-2 leading-relaxed">
                      {plan.description}
                    </p>
                  </div>

                  <ul className="space-y-2 text-xs text-[#333842] pt-3 border-t border-[#E2DFD6]">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <span className="text-[#8F6822] font-bold" aria-hidden="true">
                          ✓
                        </span>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={`/auth/sign-up?plan=${plan.tier}`}
                  className="mt-6 orgx-btn-primary text-center"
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
        <h2 className="font-serif text-2xl font-bold text-[#12151C]">
          Value Chain &amp; Module Allocation
        </h2>
        <div className="overflow-x-auto bg-white border border-[#E2DFD6]">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-[#F1EFE9] border-b border-[#E2DFD6] text-xs font-mono uppercase text-[#12151C]">
                <th className="p-4">Journey Stage</th>
                <th className="p-4">Product / Module</th>
                <th className="p-4">Commercial Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2DFD6]">
              {COMPLEMENTARY_PRODUCTS.map((row) => (
                <tr key={row.product}>
                  <td className="p-4 font-semibold text-[#8F6822]">{row.stage}</td>
                  <td className="p-4 font-medium text-[#12151C]">{row.product}</td>
                  <td className="p-4 text-[#333842]">{row.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
