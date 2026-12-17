"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState, useSyncExternalStore } from "react";
import {
  GROWTH_STAGES,
  HEADCOUNT_BANDS,
  OPERATING_MODEL_TYPES,
} from "@/lib/domain/types";

const subscribeNoop = () => () => {};
const ONBOARDING_PLANS = new Set([
  "deep_diagnostic",
  "intelligence",
  "transformation",
  "partner_starter",
  "partner_pro",
  "white_label",
  "explorer",
  "pro",
  "business",
]);

export default function OnboardingPage() {
  const router = useRouter();
  const planParam = useSyncExternalStore(
    subscribeNoop,
    () => new URLSearchParams(window.location.search).get("plan"),
    () => null
  );
  const selectedPlan =
    planParam && ONBOARDING_PLANS.has(planParam) ? planParam : null;
  const [organizationName, setOrganizationName] = useState("");
  const [industry, setIndustry] = useState("");
  const [headcountBand, setHeadcountBand] = useState<string>("26-75");
  const [growthStage, setGrowthStage] = useState<string>("series-a");
  const [operatingModelType, setOperatingModelType] = useState<string>(
    "functional-hierarchy"
  );
  const [primaryGeography, setPrimaryGeography] = useState("International");
  const [foundedYear, setFoundedYear] = useState("");
  const [primaryChallenge, setPrimaryChallenge] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const orgRes = await fetch("/api/organizations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationName,
          industry,
          headcountBand,
          growthStage,
          operatingModelType,
          primaryGeography,
          foundedYear: foundedYear ? Number(foundedYear) : null,
          primaryChallenge,
        }),
      });

      const orgData = await orgRes.json();
      if (orgRes.status === 401) {
        router.push("/auth/sign-in");
        return;
      }
      if (!orgRes.ok) {
        setError(orgData.error || "Please review your organization profile fields.");
        return;
      }

      // Immediately create the initial Organization X-Ray assessment
      const assessRes = await fetch("/api/assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationId: orgData.organization.id,
          title: `${orgData.organization.name} — Initial Organization X-Ray`,
        }),
      });
      const assessData = await assessRes.json();
      if (selectedPlan) {
        router.push(`/dashboard?selectedPlan=${encodeURIComponent(selectedPlan)}`);
        router.refresh();
      } else if (assessRes.ok && assessData.assessment?.id) {
        router.push(`/assessments/${assessData.assessment.id}`);
        router.refresh();
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Network error while saving your organization profile.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-5 py-14">
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-8 space-y-6">
        <header className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)]">
            Step 1 of 2 · Organization Context
          </p>
          <h1 id="onboarding-heading" className="font-serif text-3xl font-semibold">
            Configure your organization profile
          </h1>
          <p className="text-sm text-[var(--ink-secondary)]">
            ORGX adapts its diagnostic questions to your company size, growth
            stage, and current operating model.
          </p>
        </header>

        <div aria-live="polite">
          {error && (
            <p
              role="alert"
              className="text-sm text-red-800 bg-red-50 border border-red-200 rounded-md px-3.5 py-2.5"
            >
              {error}
            </p>
          )}
        </div>

        <form
          method="POST"
          action="/api/organizations"
          aria-labelledby="onboarding-heading"
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="org-name" className="text-sm font-semibold">
                Company / Organization name <span aria-hidden="true">*</span>
              </label>
              <input
                id="org-name"
                name="organizationName"
                type="text"
                autoComplete="organization"
                required
                minLength={2}
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="industry" className="text-sm font-semibold">
                Industry / Sector <span aria-hidden="true">*</span>
              </label>
              <input
                id="industry"
                name="industry"
                type="text"
                required
                placeholder="e.g., B2B SaaS, AI Infrastructure"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
              />
            </div>
          </div>

          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold mb-1">
              Headcount band <span aria-hidden="true">*</span>
            </legend>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {HEADCOUNT_BANDS.map((band) => (
                <label
                  key={band}
                  htmlFor={`hc-${band}`}
                  className={`flex items-center justify-center gap-2 px-3 py-3 border rounded-md text-sm font-mono cursor-pointer ${
                    headcountBand === band
                      ? "border-[var(--accent-primary)] bg-blue-50/50 font-semibold"
                      : "border-[var(--border-strong)] bg-white"
                  }`}
                >
                  <input
                    id={`hc-${band}`}
                    type="radio"
                    name="headcountBand"
                    value={band}
                    checked={headcountBand === band}
                    onChange={() => setHeadcountBand(band)}
                    className="accent-[var(--accent-primary)]"
                  />
                  <span>{band}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="growth-stage" className="text-sm font-semibold">
                Company stage <span aria-hidden="true">*</span>
              </label>
              <select
                id="growth-stage"
                name="growthStage"
                value={growthStage}
                onChange={(e) => setGrowthStage(e.target.value)}
                className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
              >
                {GROWTH_STAGES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="operating-model" className="text-sm font-semibold">
                Current operating model <span aria-hidden="true">*</span>
              </label>
              <select
                id="operating-model"
                name="operatingModelType"
                value={operatingModelType}
                onChange={(e) => setOperatingModelType(e.target.value)}
                className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
              >
                {OPERATING_MODEL_TYPES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="geography" className="text-sm font-semibold">
                Primary geography
              </label>
              <input
                id="geography"
                name="primaryGeography"
                type="text"
                value={primaryGeography}
                onChange={(e) => setPrimaryGeography(e.target.value)}
                className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="founded-year" className="text-sm font-semibold">
                Founded year (optional)
              </label>
              <input
                id="founded-year"
                name="foundedYear"
                type="text"
                inputMode="numeric"
                pattern="\d{4}"
                placeholder="e.g., 2023"
                value={foundedYear}
                onChange={(e) => setFoundedYear(e.target.value)}
                className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="primary-challenge" className="text-sm font-semibold">
              Primary organizational challenge right now{" "}
              <span aria-hidden="true">*</span>
            </label>
            <span id="challenge-hint" className="text-xs text-[var(--ink-muted)]">
              Describe what slows decisions, coordination, or execution down today (min 10 characters).
            </span>
            <textarea
              id="primary-challenge"
              name="primaryChallenge"
              rows={3}
              required
              minLength={10}
              aria-describedby="challenge-hint"
              value={primaryChallenge}
              onChange={(e) => setPrimaryChallenge(e.target.value)}
              className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[48px] px-5 py-3 text-sm font-semibold text-white bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] rounded-md cursor-pointer disabled:opacity-60"
          >
            {submitting
              ? "Creating Organization & Assessment..."
              : "Save Profile & Start Organization X-Ray"}
          </button>
        </form>
      </div>
    </div>
  );
}
