"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { RoiAnalysisRecord } from "@/lib/roi-calculator/types";

interface OrgOption {
  id: string;
  name: string;
}

export function RoiCalculatorClient({
  organizations,
  initialAnalyses,
  isAuthenticated,
}: {
  organizations: OrgOption[];
  initialAnalyses: RoiAnalysisRecord[];
  isAuthenticated: boolean;
}) {
  const router = useRouter();
  const [organizationId, setOrganizationId] = useState(
    organizations[0]?.id ?? ""
  );
  const [workflowName, setWorkflowName] = useState(
    "Customer Onboarding & Weekly KPI Reporting"
  );
  const [runsPerWeek, setRunsPerWeek] = useState(120);
  const [manualMinutesPerRun, setManualMinutesPerRun] = useState(18);
  const [fullyLoadedHourlyRateUsd, setFullyLoadedHourlyRateUsd] = useState(75);
  const [automationCaptureRatePct, setAutomationCaptureRatePct] = useState(70);
  const [humanReviewMinutesPerRun, setHumanReviewMinutesPerRun] = useState(3);
  const [implementationCostUsd, setImplementationCostUsd] = useState(6000);
  const [monthlyToolAndLlmCostUsd, setMonthlyToolAndLlmCostUsd] = useState(250);
  const [monthlyMaintenanceHours, setMonthlyMaintenanceHours] = useState(4);
  const [riskLevel, setRiskLevel] = useState<"low" | "medium" | "high">("medium");

  const [analyses, setAnalyses] =
    useState<RoiAnalysisRecord[]>(initialAnalyses);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/roi-calculator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationId,
          workflowName,
          runsPerWeek: Number(runsPerWeek),
          manualMinutesPerRun: Number(manualMinutesPerRun),
          fullyLoadedHourlyRateUsd: Number(fullyLoadedHourlyRateUsd),
          automationCaptureRatePct: Number(automationCaptureRatePct),
          humanReviewMinutesPerRun: Number(humanReviewMinutesPerRun),
          implementationCostUsd: Number(implementationCostUsd),
          monthlyToolAndLlmCostUsd: Number(monthlyToolAndLlmCostUsd),
          monthlyMaintenanceHours: Number(monthlyMaintenanceHours),
          riskLevel,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to compute ROI.");
        return;
      }
      setAnalyses((prev) => [data.analysis, ...prev]);
      router.refresh();
    } catch {
      setError("Network error while calculating ROI.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-8 space-y-4">
        <h2 className="font-serif text-2xl font-semibold">
          Sign in to model AI Automation ROI &amp; Payback
        </h2>
        <p className="text-sm text-[var(--ink-secondary)]">
          Quantify gross labor savings, human review overhead, LLM/tooling
          costs, sensitivity scenarios, and governance risks before committing
          engineering budget.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/auth/sign-up"
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[var(--accent-primary)] rounded-md"
          >
            Create Account
          </Link>
          <Link
            href="/auth/sign-in"
            className="px-5 py-2.5 text-sm font-semibold border border-[var(--border-strong)] rounded-md bg-white"
          >
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  if (organizations.length === 0) {
    return (
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-8 space-y-4">
        <p className="text-sm text-[var(--ink-secondary)]">
          Create an organization profile first to save ROI analyses.
        </p>
        <Link
          href="/onboarding"
          className="inline-block px-5 py-2.5 text-sm font-semibold text-white bg-[var(--accent-primary)] rounded-md"
        >
          Create Organization Profile
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <section className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-6 md:p-8 space-y-5">
        <h2 id="roi-heading" className="font-serif text-2xl font-semibold">
          Model Workflow Automation Economics
        </h2>

        <div aria-live="polite">
          {error && (
            <p
              role="alert"
              className="text-sm text-red-800 bg-red-50 border border-red-200 rounded px-3.5 py-2.5"
            >
              {error}
            </p>
          )}
        </div>

        <form
          method="POST"
          action="/api/roi-calculator"
          aria-labelledby="roi-heading"
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="roi-org" className="text-sm font-semibold">
                Organization
              </label>
              <select
                id="roi-org"
                value={organizationId}
                onChange={(e) => setOrganizationId(e.target.value)}
                className="px-3 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
              >
                {organizations.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2 flex flex-col gap-1.5">
              <label htmlFor="roi-workflow" className="text-sm font-semibold">
                Target Workflow Name
              </label>
              <input
                id="roi-workflow"
                type="text"
                required
                minLength={3}
                value={workflowName}
                onChange={(e) => setWorkflowName(e.target.value)}
                className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="roi-runs" className="text-sm font-semibold">
                Runs / Week
              </label>
              <input
                id="roi-runs"
                type="number"
                min={1}
                max={50000}
                value={runsPerWeek}
                onChange={(e) => setRunsPerWeek(Number(e.target.value))}
                className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white font-mono"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="roi-manual" className="text-sm font-semibold">
                Manual Min / Run
              </label>
              <input
                id="roi-manual"
                type="number"
                min={1}
                max={480}
                value={manualMinutesPerRun}
                onChange={(e) => setManualMinutesPerRun(Number(e.target.value))}
                className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white font-mono"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="roi-rate" className="text-sm font-semibold">
                Hourly Labor Rate ($)
              </label>
              <input
                id="roi-rate"
                type="number"
                min={15}
                max={500}
                value={fullyLoadedHourlyRateUsd}
                onChange={(e) =>
                  setFullyLoadedHourlyRateUsd(Number(e.target.value))
                }
                className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white font-mono"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="roi-capture" className="text-sm font-semibold">
                Automation Capture (%)
              </label>
              <input
                id="roi-capture"
                type="number"
                min={10}
                max={95}
                value={automationCaptureRatePct}
                onChange={(e) =>
                  setAutomationCaptureRatePct(Number(e.target.value))
                }
                className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white font-mono"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="roi-review" className="text-sm font-semibold">
                Human Review Min/Run
              </label>
              <input
                id="roi-review"
                type="number"
                min={0}
                max={120}
                value={humanReviewMinutesPerRun}
                onChange={(e) =>
                  setHumanReviewMinutesPerRun(Number(e.target.value))
                }
                className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white font-mono"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="roi-impl" className="text-sm font-semibold">
                Upfront Build ($)
              </label>
              <input
                id="roi-impl"
                type="number"
                min={0}
                max={500000}
                value={implementationCostUsd}
                onChange={(e) =>
                  setImplementationCostUsd(Number(e.target.value))
                }
                className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white font-mono"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="roi-llm" className="text-sm font-semibold">
                Monthly LLM/Tools ($)
              </label>
              <input
                id="roi-llm"
                type="number"
                min={0}
                max={100000}
                value={monthlyToolAndLlmCostUsd}
                onChange={(e) =>
                  setMonthlyToolAndLlmCostUsd(Number(e.target.value))
                }
                className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white font-mono"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="roi-maint" className="text-sm font-semibold">
                Maintenance Hrs/Mo
              </label>
              <input
                id="roi-maint"
                type="number"
                min={0}
                max={200}
                value={monthlyMaintenanceHours}
                onChange={(e) =>
                  setMonthlyMaintenanceHours(Number(e.target.value))
                }
                className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white font-mono"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="roi-risk" className="text-sm font-semibold">
                Governance Risk
              </label>
              <select
                id="roi-risk"
                value={riskLevel}
                onChange={(e) =>
                  setRiskLevel(e.target.value as "low" | "medium" | "high")
                }
                className="px-3 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
              >
                <option value="low">Low (Internal / Read-Only)</option>
                <option value="medium">Medium (Staged Workflows)</option>
                <option value="high">High (Customer / Financial)</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="min-h-[48px] px-6 py-3 text-sm font-semibold text-white bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] rounded-md cursor-pointer disabled:opacity-60"
          >
            {submitting
              ? "Calculating Year-1 ROI..."
              : "Calculate Automation ROI & Payback"}
          </button>
        </form>
      </section>

      {analyses.length > 0 && (
        <section className="space-y-6">
          {(() => {
            const latest = analyses[0];
            return (
              <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-6 md:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
                  <div>
                    <span className="font-mono text-xs uppercase text-[var(--accent-primary)] font-semibold">
                      Year-1 Financial Projection · {latest.modelVersion}
                    </span>
                    <h2 className="font-serif text-2xl font-semibold mt-1">
                      {latest.workflowName}
                    </h2>
                  </div>
                  <span className="font-mono text-xs text-[var(--ink-muted)]">
                    Checksum: {latest.checksum.slice(0, 14)}...
                  </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    {
                      label: "Year-1 Net Benefit",
                      val: `$${latest.annualNetBenefitUsd.toLocaleString()}`,
                    },
                    {
                      label: "Year-1 ROI",
                      val: `${latest.roiPct}%`,
                    },
                    {
                      label: "Payback Period",
                      val:
                        latest.paybackMonths != null
                          ? `${latest.paybackMonths} mo`
                          : "Not achieved in Y1",
                    },
                    {
                      label: "Net Hours Reclaimed",
                      val: `${latest.hoursReclaimedYearly} hrs/yr`,
                    },
                  ].map((kpi) => (
                    <div
                      key={kpi.label}
                      className="bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-lg p-4"
                    >
                      <p className="font-mono text-xs uppercase text-[var(--ink-muted)]">
                        {kpi.label}
                      </p>
                      <p className="font-mono text-2xl font-semibold mt-1">
                        {kpi.val}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="overflow-x-auto border border-[var(--border-hairline)] rounded-lg">
                  <table className="w-full text-left border-collapse text-xs">
                    <caption className="px-4 py-2.5 text-left font-mono uppercase text-[var(--ink-muted)] bg-[var(--bg-subtle)] border-b border-[var(--border-hairline)]">
                      ROI Sensitivity Scenarios (Conservative vs Base vs Optimistic)
                    </caption>
                    <thead>
                      <tr className="border-b border-[var(--border-hairline)] text-[var(--ink-muted)] uppercase">
                        <th scope="col" className="px-4 py-2.5">Scenario</th>
                        <th scope="col" className="px-4 py-2.5">Capture Rate</th>
                        <th scope="col" className="px-4 py-2.5">Annual Net Benefit</th>
                        <th scope="col" className="px-4 py-2.5">Year-1 ROI</th>
                        <th scope="col" className="px-4 py-2.5">Payback</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-hairline)] font-mono">
                      {latest.scenarios.map((s) => (
                        <tr key={s.label}>
                          <th scope="row" className="px-4 py-2.5 font-sans font-semibold">
                            {s.label}
                          </th>
                          <td className="px-4 py-2.5">{s.captureRatePct}%</td>
                          <td className="px-4 py-2.5">
                            ${s.annualNetBenefitUsd.toLocaleString()}
                          </td>
                          <td className="px-4 py-2.5">{s.roiPct}%</td>
                          <td className="px-4 py-2.5">
                            {s.paybackMonths != null ? `${s.paybackMonths} mo` : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="grid gap-4 md:grid-cols-2 text-xs">
                  <div className="bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-lg p-5 space-y-1.5">
                    <h3 className="font-mono uppercase text-[var(--ink-muted)] font-semibold">
                      Explicit Financial Assumptions
                    </h3>
                    <ul className="list-disc pl-4 space-y-1 text-[var(--ink-secondary)]">
                      {latest.explicitAssumptions.map((a) => (
                        <li key={a}>{a}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-5 space-y-1.5">
                    <h3 className="font-mono uppercase text-amber-900 font-semibold">
                      Risks &amp; Governance Controls
                    </h3>
                    <ul className="list-disc pl-4 space-y-1 text-[var(--ink-primary)]">
                      {latest.risksAndControls.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })()}
        </section>
      )}
    </div>
  );
}
