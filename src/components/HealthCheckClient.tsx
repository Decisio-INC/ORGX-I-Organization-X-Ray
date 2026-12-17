"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Download, ShieldCheck } from "lucide-react";
import {
  HEALTH_CHECK_QUESTIONS,
  HealthCheckResult,
} from "@/lib/health-check/engine";

const SCALE_OPTIONS = [
  { value: 1, label: "1 — Strongly Disagree" },
  { value: 2, label: "2 — Disagree" },
  { value: 3, label: "3 — Mixed / Inconsistent" },
  { value: 4, label: "4 — Agree" },
  { value: 5, label: "5 — Strongly Agree" },
];

export function HealthCheckClient() {
  const [step, setStep] = useState<"questions" | "capture" | "results">("questions");
  const [answers, setAnswers] = useState<Record<string, number>>(() => {
    const defaults: Record<string, number> = {};
    for (const q of HEALTH_CHECK_QUESTIONS) {
      defaults[q.id] = 3;
    }
    return defaults;
  });

  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [companySize, setCompanySize] = useState<
    "1-9" | "10-25" | "26-75" | "76-200" | "200+"
  >("26-75");
  const [industry, setIndustry] = useState("B2B SaaS / Technology");
  const [marketingConsent, setMarketingConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<HealthCheckResult | null>(null);
  const [leadId, setLeadId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/health-check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "start", leadSource: "health_check_page" }),
    }).catch(() => {});
  }, []);

  async function handleSubmitLead(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/health-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          fullName: fullName.trim() || null,
          companyName,
          companySize,
          industry,
          leadSource: "free_health_check",
          marketingConsent,
          answers,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to generate your results.");
        return;
      }
      setResult(data.result as HealthCheckResult);
      setLeadId(data.leadId ?? null);
      setStep("results");
    } catch {
      setError("Network error while calculating your Health Check.");
    } finally {
      setSubmitting(false);
    }
  }

  function downloadSummary() {
    if (!result) return;
    const lines = [
      `ORGX FREE HEALTH CHECK — EXECUTIVE SUMMARY`,
      `Organization: ${companyName} (${companySize} employees · ${industry})`,
      `Preliminary Score: ${result.preliminaryScore}/100 (${result.maturityBand})`,
      ``,
      `SIX-DIMENSION PREVIEW`,
      ...result.dimensions.map((d) => `- ${d.label}: ${d.score}/100 (${d.band})`),
      ``,
      `TOP 3 FRICTION SIGNALS DETECTED`,
      ...result.topThreeFrictionSignals.map(
        (s, idx) => `${idx + 1}. [${s.dimensionLabel}] ${s.signal} (Severity: ${s.severityScore}/100)`
      ),
      ``,
      `PRIORITY RECOMMENDATION`,
      `${result.priorityRecommendation.title}`,
      `${result.priorityRecommendation.rationale}`,
      `Immediate First Step: ${result.priorityRecommendation.firstStep}`,
      ``,
      `NEXT STEP: ${result.conversionOffer.recommendedProductName} (${result.conversionOffer.priceDisplay})`,
      `${result.conversionOffer.whatWasIdentified}`,
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ORGX-Health-Check-${companyName.replace(/[^a-z0-9]+/gi, "-")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-8">
      {step === "questions" && (
        <div className="bg-white border border-[#E2DFD6] p-6 sm:p-8 space-y-8">
          <div className="border-b border-[#E2DFD6] pb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-mono font-bold uppercase tracking-[0.16em] text-[#8F6822]">
                Step 1 of 2 · 12 Quick Indicators (~5 Minutes)
              </p>
              <h2 className="font-serif text-2xl font-bold text-[#12151C] mt-1">
                Evaluate how work, decisions, and AI readiness operate today
              </h2>
            </div>
            <span className="text-xs font-mono text-[#5A606B]">
              1 = Strongly Disagree · 5 = Strongly Agree
            </span>
          </div>

          <div className="space-y-6">
            {HEALTH_CHECK_QUESTIONS.map((q, idx) => (
              <fieldset
                key={q.id}
                className="border border-[#E2DFD6] bg-[#F8F8F5] p-5 space-y-3"
              >
                <legend className="text-sm font-semibold text-[#12151C] px-1">
                  {idx + 1}. {q.prompt}
                </legend>
                <div className="grid gap-2 sm:grid-cols-5">
                  {SCALE_OPTIONS.map((opt) => {
                    const checked = answers[q.id] === opt.value;
                    return (
                      <label
                        key={opt.value}
                        htmlFor={`${q.id}_${opt.value}`}
                        className={`flex items-center gap-2 p-2.5 border text-xs cursor-pointer transition-colors ${
                          checked
                            ? "border-[#12151C] bg-[#12151C] text-white font-semibold"
                            : "border-[#E2DFD6] bg-white text-[#333842] hover:bg-[#F1EFE9]"
                        }`}
                      >
                        <input
                          id={`${q.id}_${opt.value}`}
                          type="radio"
                          name={q.id}
                          value={opt.value}
                          checked={checked}
                          onChange={() =>
                            setAnswers((prev) => ({ ...prev, [q.id]: opt.value }))
                          }
                          className="accent-[#A87D2D]"
                        />
                        <span>{opt.label}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => setStep("capture")}
              className="orgx-btn-gold inline-flex items-center gap-2"
            >
              Preview My Preliminary Score
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {step === "capture" && (
        <div className="max-w-xl mx-auto bg-white border border-[#E2DFD6] p-6 sm:p-8 space-y-6">
          <header className="space-y-2 border-b border-[#E2DFD6] pb-4">
            <p className="text-[11px] font-mono font-bold uppercase tracking-[0.16em] text-[#8F6822]">
              Step 2 of 2 · Deliver Your Personalized Health Check
            </p>
            <h2 className="font-serif text-2xl font-bold text-[#12151C]">
              Where should we send your diagnostic summary?
            </h2>
            <p className="text-sm text-[#333842]">
              Your work email is used strictly to generate and deliver your
              personalized Health Check mini-dashboard and summary report.
            </p>
          </header>

          {error && (
            <p
              role="alert"
              className="text-sm text-[#8C2D19] bg-[#FDF2F0] border border-[#E5B8AF] px-3.5 py-2.5"
            >
              {error}
            </p>
          )}

          <form onSubmit={handleSubmitLead} className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="hc-email" className="text-sm font-semibold text-[#12151C]">
                Work email <span aria-hidden="true">*</span>
              </label>
              <input
                id="hc-email"
                type="email"
                required
                placeholder="founder@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="orgx-input"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="hc-company" className="text-sm font-semibold text-[#12151C]">
                  Company name <span aria-hidden="true">*</span>
                </label>
                <input
                  id="hc-company"
                  type="text"
                  required
                  placeholder="Acme Systems"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="orgx-input"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="hc-name" className="text-sm font-semibold text-[#12151C]">
                  Your name (optional)
                </label>
                <input
                  id="hc-name"
                  type="text"
                  placeholder="Alex Rivera"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="orgx-input"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="hc-size" className="text-sm font-semibold text-[#12151C]">
                  Company size <span aria-hidden="true">*</span>
                </label>
                <select
                  id="hc-size"
                  value={companySize}
                  onChange={(e) =>
                    setCompanySize(
                      e.target.value as "1-9" | "10-25" | "26-75" | "76-200" | "200+"
                    )
                  }
                  className="orgx-input"
                >
                  <option value="1-9">1–9 employees</option>
                  <option value="10-25">10–25 employees</option>
                  <option value="26-75">26–75 employees</option>
                  <option value="76-200">76–200 employees</option>
                  <option value="200+">200+ employees</option>
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="hc-industry" className="text-sm font-semibold text-[#12151C]">
                  Industry <span aria-hidden="true">*</span>
                </label>
                <input
                  id="hc-industry"
                  type="text"
                  required
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="orgx-input"
                />
              </div>
            </div>

            <div className="border border-[#E2DFD6] bg-[#F1EFE9] p-3.5 space-y-2">
              <label
                htmlFor="hc-consent"
                className="flex items-start gap-2.5 text-xs text-[#333842] cursor-pointer"
              >
                <input
                  id="hc-consent"
                  type="checkbox"
                  checked={marketingConsent}
                  onChange={(e) => setMarketingConsent(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#A87D2D]"
                />
                <span>
                  <strong>Optional:</strong> Send me the 4-part ORGX educational
                  briefing sequence on organizational friction and adaptive
                  operating models. (Unchecked by default; not required to view
                  your diagnostic results.)
                </span>
              </label>
              <p className="text-[11px] text-[#5A606B] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#1F4D3F]" aria-hidden="true" />
                <span>
                  Protected under our{" "}
                  <Link href="/privacy" className="underline text-[#12151C]">
                    Privacy Policy
                  </Link>
                  . Unsubscribe anytime.
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep("questions")}
                className="orgx-btn-outline"
              >
                ← Review Answers
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="orgx-btn-gold disabled:opacity-60"
              >
                {submitting ? "Generating Score..." : "Unlock Free Mini-Dashboard"}
              </button>
            </div>
          </form>
        </div>
      )}

      {step === "results" && result && (
        <div className="space-y-8">
          {/* Free Mini-Dashboard Header */}
          <div className="bg-white border border-[#E2DFD6] border-t-4 border-t-[#A87D2D] p-6 sm:p-8 grid gap-6 md:grid-cols-12 items-center">
            <div className="md:col-span-7 space-y-2">
              <p className="text-[11px] font-mono font-bold uppercase tracking-[0.16em] text-[#8F6822]">
                ORGX Free Health Check · Preliminary Mini-Dashboard
              </p>
              <h2 className="font-serif text-3xl font-bold text-[#12151C]">
                {companyName}
              </h2>
              <p className="text-sm text-[#5A606B]">
                {companySize} employees · {industry} · Proprietary baseline
                indicator ({result.methodologyVersion})
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={downloadSummary}
                  className="orgx-btn-outline inline-flex items-center gap-2 text-xs"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  Download Summary (.txt)
                </button>
                {leadId && (
                  <Link
                    href={`/unsubscribe?lead=${encodeURIComponent(leadId)}`}
                    className="text-xs text-[#5A606B] underline self-center"
                  >
                    Email Preferences
                  </Link>
                )}
              </div>
            </div>

            <div className="md:col-span-5 bg-[#F8F8F5] border border-[#E2DFD6] p-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-mono uppercase text-[#5A606B]">
                  Preliminary Health Score
                </p>
                <p className="font-serif text-4xl font-bold text-[#12151C] tabular-nums mt-1">
                  {result.preliminaryScore}
                  <span className="text-base font-normal text-[#5A606B]">/100</span>
                </p>
              </div>
              <span className="px-3 py-1 text-xs font-mono font-bold uppercase tracking-wider bg-[#12151C] text-[#D9B25F]">
                {result.maturityBand}
              </span>
            </div>
          </div>

          {/* 6-Dimension Preview + Top 3 Friction Signals */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6 bg-white border border-[#E2DFD6] p-6 space-y-4">
              <h3 className="font-serif text-xl font-bold text-[#12151C]">
                Six Organizational Dimensions Preview
              </h3>
              <div className="space-y-3">
                {result.dimensions.map((d) => (
                  <div key={d.dimensionKey} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-[#12151C]">
                        {d.label}
                      </span>
                      <span className="font-mono text-[#333842] tabular-nums">
                        {d.score}/100 · {d.band}
                      </span>
                    </div>
                    <div className="h-2 bg-[#F1EFE9] overflow-hidden">
                      <div
                        className="h-full"
                        style={{
                          width: `${d.score}%`,
                          backgroundColor:
                            d.score < 45
                              ? "#8C2D19"
                              : d.score < 65
                              ? "#A87D2D"
                              : "#1F4D3F",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <div className="bg-white border border-[#E2DFD6] p-6 space-y-4">
                <h3 className="font-serif text-xl font-bold text-[#12151C]">
                  Three Principal Friction Signals Detected
                </h3>
                <ul className="space-y-3">
                  {result.topThreeFrictionSignals.map((sig, i) => (
                    <li
                      key={sig.signal}
                      className="border-l-2 border-[#A87D2D] pl-3.5 space-y-0.5"
                    >
                      <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8F6822]">
                        Signal 0{i + 1} · {sig.dimensionLabel}
                      </p>
                      <p className="text-sm font-medium text-[#12151C]">
                        {sig.signal}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-[#F1EFE9] border border-[#E2DFD6] p-6 space-y-2">
                <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8F6822]">
                  1 Priority Recommendation · {result.priorityRecommendation.dimensionLabel}
                </p>
                <h3 className="font-serif text-lg font-bold text-[#12151C]">
                  {result.priorityRecommendation.title}
                </h3>
                <p className="text-sm text-[#333842]">
                  {result.priorityRecommendation.rationale}
                </p>
                <p className="text-xs font-semibold text-[#12151C] pt-1">
                  First Immediate Action: {result.priorityRecommendation.firstStep}
                </p>
              </div>
            </div>
          </div>

          {/* Dynamic Personalized Conversion Offer (Evidence-Based, Zero Fake Urgency) */}
          <div className="bg-[#F8F8F5] border-2 border-[#12151C] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2DFD6] pb-4">
              <div className="space-y-1 max-w-2xl">
                <p className="text-[11px] font-mono font-bold uppercase tracking-[0.16em] text-[#8F6822]">
                  Recommended Next Step Based On Your Results
                </p>
                <h3 className="font-serif text-2xl font-bold text-[#12151C]">
                  {result.conversionOffer.recommendedProductName} —{" "}
                  {result.conversionOffer.priceDisplay}
                </h3>
                <p className="text-sm text-[#333842]">
                  {result.conversionOffer.whatWasIdentified}
                </p>
              </div>
              <Link
                href="/auth/sign-up?plan=deep_diagnostic"
                className="orgx-btn-gold inline-flex items-center gap-2 shrink-0"
              >
                Unlock Deep Diagnostic ($499)
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid gap-6 md:grid-cols-3 text-sm">
              <div className="space-y-2">
                <h4 className="font-bold text-xs uppercase tracking-wider text-[#12151C]">
                  What Remains Unknown
                </h4>
                <ul className="space-y-1.5 text-xs text-[#333842]">
                  {result.conversionOffer.whatRemainsUnknown.map((u) => (
                    <li key={u}>· {u}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-bold text-xs uppercase tracking-wider text-[#12151C]">
                  What Deep Diagnostic Reveals
                </h4>
                <ul className="space-y-1.5 text-xs text-[#333842]">
                  {result.conversionOffer.whatDeeperAssessmentReveals.map((r) => (
                    <li key={r}>· {r}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-bold text-xs uppercase tracking-wider text-[#12151C]">
                  Additional Deliverables Unlocked
                </h4>
                <ul className="space-y-1.5 text-xs text-[#333842]">
                  {result.conversionOffer.additionalDeliverables.map((del) => (
                    <li key={del} className="flex items-start gap-1.5">
                      <CheckCircle2
                        className="w-3.5 h-3.5 text-[#1F4D3F] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{del}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
