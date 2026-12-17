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
        <div className="bg-white border border-[#DCD6CA] p-6 sm:p-8 space-y-8">
          <div className="border-b border-[#EAE5DA] pb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#9E1B1B]">
                Step 1 of 2 · 12 Quick Indicators (~5 Minutes)
              </p>
              <h2 className="font-serif text-2xl font-bold text-[#14253A] mt-1">
                Evaluate how work, decisions, and AI readiness operate today
              </h2>
            </div>
            <span className="text-xs font-mono text-[#657B8D]">
              1 = Strongly Disagree · 5 = Strongly Agree
            </span>
          </div>

          <div className="space-y-6">
            {HEALTH_CHECK_QUESTIONS.map((q, idx) => (
              <fieldset
                key={q.id}
                className="border border-[#EAE5DA] bg-[#FCFBF8] p-5 space-y-3"
              >
                <legend className="text-sm font-semibold text-[#14253A] px-1">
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
                            ? "border-[#14253A] bg-[#14253A] text-white font-semibold"
                            : "border-[#DCD6CA] bg-white text-[#30343B] hover:bg-[#F6F4EE]"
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
                          className="accent-[#9E1B1B]"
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
              className="rri-btn-crimson inline-flex items-center gap-2"
            >
              Preview My Preliminary Score
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {step === "capture" && (
        <div className="max-w-xl mx-auto bg-white border border-[#DCD6CA] p-6 sm:p-8 space-y-6">
          <header className="space-y-2 border-b border-[#EAE5DA] pb-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#9E1B1B]">
              Step 2 of 2 · Deliver Your Personalized Health Check
            </p>
            <h2 className="font-serif text-2xl font-bold text-[#14253A]">
              Where should we send your diagnostic summary?
            </h2>
            <p className="text-sm text-[#30343B]">
              Your work email is used strictly to generate and deliver your
              personalized Health Check mini-dashboard and summary report.
            </p>
          </header>

          {error && (
            <p
              role="alert"
              className="text-sm text-red-800 bg-red-50 border border-red-200 px-3.5 py-2.5"
            >
              {error}
            </p>
          )}

          <form onSubmit={handleSubmitLead} className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="hc-email" className="text-sm font-semibold text-[#14253A]">
                Work email <span aria-hidden="true">*</span>
              </label>
              <input
                id="hc-email"
                type="email"
                required
                placeholder="founder@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rri-input"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="hc-company" className="text-sm font-semibold text-[#14253A]">
                  Company name <span aria-hidden="true">*</span>
                </label>
                <input
                  id="hc-company"
                  type="text"
                  required
                  placeholder="Acme Systems"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="rri-input"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="hc-name" className="text-sm font-semibold text-[#14253A]">
                  Your name (optional)
                </label>
                <input
                  id="hc-name"
                  type="text"
                  placeholder="Alex Rivera"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="rri-input"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="hc-size" className="text-sm font-semibold text-[#14253A]">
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
                  className="rri-input"
                >
                  <option value="1-9">1–9 employees</option>
                  <option value="10-25">10–25 employees</option>
                  <option value="26-75">26–75 employees</option>
                  <option value="76-200">76–200 employees</option>
                  <option value="200+">200+ employees</option>
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="hc-industry" className="text-sm font-semibold text-[#14253A]">
                  Industry <span aria-hidden="true">*</span>
                </label>
                <input
                  id="hc-industry"
                  type="text"
                  required
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="rri-input"
                />
              </div>
            </div>

            <div className="border border-[#DCD6CA] bg-[#F6F4EE] p-3.5 space-y-2">
              <label
                htmlFor="hc-consent"
                className="flex items-start gap-2.5 text-xs text-[#30343B] cursor-pointer"
              >
                <input
                  id="hc-consent"
                  type="checkbox"
                  checked={marketingConsent}
                  onChange={(e) => setMarketingConsent(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#14253A]"
                />
                <span>
                  <strong>Optional:</strong> Send me the 4-part ORGX educational
                  briefing sequence on organizational friction and adaptive
                  operating models. (Unchecked by default; not required to view
                  your diagnostic results.)
                </span>
              </label>
              <p className="text-[11px] text-[#657B8D] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#14253A]" aria-hidden="true" />
                <span>
                  Protected under our{" "}
                  <Link href="/privacy" className="underline text-[#14253A]">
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
                className="rri-btn-outline"
              >
                ← Review Answers
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rri-btn-crimson disabled:opacity-60"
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
          <div className="bg-white border border-[#DCD6CA] border-t-4 border-t-[#14253A] p-6 sm:p-8 grid gap-6 md:grid-cols-12 items-center">
            <div className="md:col-span-7 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#9E1B1B]">
                ORGX Free Health Check · Preliminary Mini-Dashboard
              </p>
              <h2 className="font-serif text-3xl font-bold text-[#14253A]">
                {companyName}
              </h2>
              <p className="text-sm text-[#657B8D]">
                {companySize} employees · {industry} · Proprietary baseline
                indicator ({result.methodologyVersion})
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={downloadSummary}
                  className="rri-btn-outline inline-flex items-center gap-2 text-xs"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  Download Summary (.txt)
                </button>
                {leadId && (
                  <Link
                    href={`/unsubscribe?lead=${encodeURIComponent(leadId)}`}
                    className="text-xs text-[#657B8D] underline self-center"
                  >
                    Email Preferences
                  </Link>
                )}
              </div>
            </div>

            <div className="md:col-span-5 bg-[#FCFBF8] border border-[#DCD6CA] p-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-mono uppercase text-[#657B8D]">
                  Preliminary Health Score
                </p>
                <p className="font-serif text-4xl font-bold text-[#14253A] tabular-nums mt-1">
                  {result.preliminaryScore}
                  <span className="text-base font-normal text-[#657B8D]">/100</span>
                </p>
              </div>
              <span className="px-3 py-1 text-xs font-bold uppercase tracking-wider bg-[#14253A] text-white">
                {result.maturityBand}
              </span>
            </div>
          </div>

          {/* 6-Dimension Preview + Top 3 Friction Signals */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6 bg-white border border-[#DCD6CA] p-6 space-y-4">
              <h3 className="font-serif text-xl font-bold text-[#14253A]">
                Six Organizational Dimensions Preview
              </h3>
              <div className="space-y-3">
                {result.dimensions.map((d) => (
                  <div key={d.dimensionKey} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-[#14253A]">
                        {d.label}
                      </span>
                      <span className="font-mono text-[#30343B] tabular-nums">
                        {d.score}/100 · {d.band}
                      </span>
                    </div>
                    <div className="h-2 bg-[#F6F4EE] overflow-hidden">
                      <div
                        className="h-full"
                        style={{
                          width: `${d.score}%`,
                          backgroundColor:
                            d.score < 45
                              ? "#9E1B1B"
                              : d.score < 65
                              ? "#5C4326"
                              : "#14253A",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <div className="bg-white border border-[#DCD6CA] p-6 space-y-4">
                <h3 className="font-serif text-xl font-bold text-[#14253A]">
                  Three Principal Friction Signals Detected
                </h3>
                <ul className="space-y-3">
                  {result.topThreeFrictionSignals.map((sig, i) => (
                    <li
                      key={sig.signal}
                      className="border-l-2 border-[#9E1B1B] pl-3.5 space-y-0.5"
                    >
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#9E1B1B]">
                        Signal 0{i + 1} · {sig.dimensionLabel}
                      </p>
                      <p className="text-sm font-medium text-[#14253A]">
                        {sig.signal}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-[#F6F4EE] border border-[#DCD6CA] p-6 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#14253A]">
                  1 Priority Recommendation · {result.priorityRecommendation.dimensionLabel}
                </p>
                <h3 className="font-serif text-lg font-bold text-[#14253A]">
                  {result.priorityRecommendation.title}
                </h3>
                <p className="text-sm text-[#30343B]">
                  {result.priorityRecommendation.rationale}
                </p>
                <p className="text-xs font-semibold text-[#14253A] pt-1">
                  First Immediate Action: {result.priorityRecommendation.firstStep}
                </p>
              </div>
            </div>
          </div>

          {/* Dynamic Personalized Conversion Offer (Evidence-Based, Zero Fake Urgency) */}
          <div className="bg-[#FCFBF8] border-2 border-[#14253A] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#DCD6CA] pb-4">
              <div className="space-y-1 max-w-2xl">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#9E1B1B]">
                  Recommended Next Step Based On Your Results
                </p>
                <h3 className="font-serif text-2xl font-bold text-[#14253A]">
                  {result.conversionOffer.recommendedProductName} —{" "}
                  {result.conversionOffer.priceDisplay}
                </h3>
                <p className="text-sm text-[#30343B]">
                  {result.conversionOffer.whatWasIdentified}
                </p>
              </div>
              <Link
                href="/auth/sign-up?plan=deep_diagnostic"
                className="rri-btn-crimson inline-flex items-center gap-2 shrink-0"
              >
                Unlock Deep Diagnostic ($499)
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid gap-6 md:grid-cols-3 text-sm">
              <div className="space-y-2">
                <h4 className="font-bold text-xs uppercase tracking-wider text-[#14253A]">
                  What Remains Unknown
                </h4>
                <ul className="space-y-1.5 text-xs text-[#30343B]">
                  {result.conversionOffer.whatRemainsUnknown.map((u) => (
                    <li key={u}>· {u}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-bold text-xs uppercase tracking-wider text-[#14253A]">
                  What Deep Diagnostic Reveals
                </h4>
                <ul className="space-y-1.5 text-xs text-[#30343B]">
                  {result.conversionOffer.whatDeeperAssessmentReveals.map((r) => (
                    <li key={r}>· {r}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-bold text-xs uppercase tracking-wider text-[#14253A]">
                  Additional Deliverables Unlocked
                </h4>
                <ul className="space-y-1.5 text-xs text-[#30343B]">
                  {result.conversionOffer.additionalDeliverables.map((del) => (
                    <li key={del} className="flex items-start gap-1.5">
                      <CheckCircle2
                        className="w-3.5 h-3.5 text-[#14253A] shrink-0 mt-0.5"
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
