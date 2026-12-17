import Link from "next/link";
import { Metadata } from "next";
import { Check } from "lucide-react";
import { PLAN_CATALOG, PLAN_TIERS } from "@/lib/billing/plans";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Self-service organizational intelligence plans for startups, scale-ups, and advisors.",
};

export default function PricingPage() {
  return (
    <div className="max-w-[76rem] mx-auto px-5 py-16 space-y-12">
      <header className="max-w-2xl space-y-4">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold">
          Transparent Self-Service Pricing
        </p>
        <h1 className="font-serif text-4xl font-semibold leading-tight">
          Boardroom-grade organizational intelligence without consulting retainers
        </h1>
        <p className="text-[var(--ink-secondary)] leading-relaxed">
          Begin with an exploratory preview, commission a one-time Explorer
          Organization X-Ray, or subscribe to Pro for longitudinal diagnostics,
          PowerPoint executive decks, and full intelligence-suite access.
          Published tiers represent initial commercial hypotheses.
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {PLAN_TIERS.map((tier) => {
          const plan = PLAN_CATALOG[tier];
          const featured = tier === "explorer";
          return (
            <div
              key={plan.tier}
              className={`rounded-xl p-6 flex flex-col justify-between border ${
                featured
                  ? "bg-[var(--bg-surface)] border-[var(--accent-primary)] ring-1 ring-[var(--accent-primary)]"
                  : "bg-[var(--bg-surface)] border-[var(--border-hairline)]"
              }`}
            >
              <div className="space-y-4">
                <div>
                  <h2 className="font-semibold text-lg">{plan.name}</h2>
                  <div className="flex items-baseline gap-1.5 mt-2">
                    <span className="font-mono text-3xl font-semibold tabular-nums">
                      ${plan.priceUsd}
                    </span>
                    <span className="text-xs text-[var(--ink-muted)] font-mono">
                      {plan.cadenceLabel}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--ink-secondary)] mt-2">
                    {plan.description}
                  </p>
                </div>
                <ul className="space-y-2 text-sm text-[var(--ink-secondary)] pt-2 border-t border-[var(--border-hairline)]">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check
                        className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href="/auth/sign-up"
                className={`mt-6 block text-center px-4 py-2.5 text-sm font-semibold rounded-md ${
                  featured
                    ? "bg-[var(--accent-primary)] text-white"
                    : "bg-[var(--bg-subtle)] text-[var(--ink-primary)] border border-[var(--border-strong)]"
                }`}
              >
                {tier === "free" ? "Start Free Preview" : `Choose ${plan.name}`}
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
