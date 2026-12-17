"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  AssessmentAnswerInput,
  DIMENSION_KEYS,
  DIMENSION_METADATA,
  DimensionKey,
  HeadcountBand,
} from "@/lib/domain/types";
import { getQuestionsByDimension } from "@/lib/domain/questionnaire";

interface QuestionnaireClientProps {
  assessmentId: string;
  organizationName: string;
  headcountBand: HeadcountBand;
  initialAnswers: AssessmentAnswerInput[];
}

type AnswerMap = Record<string, AssessmentAnswerInput>;

export function QuestionnaireClient({
  assessmentId,
  organizationName,
  headcountBand,
  initialAnswers,
}: QuestionnaireClientProps) {
  const router = useRouter();
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const questionsByDimension = getQuestionsByDimension(headcountBand);

  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerMap>(() => {
    const map: AnswerMap = {};
    for (const ans of initialAnswers) {
      map[ans.questionId] = ans;
    }
    return map;
  });
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const currentDimKey: DimensionKey = DIMENSION_KEYS[stepIndex];
  const currentQuestions = questionsByDimension[currentDimKey];
  const currentMeta = DIMENSION_METADATA[currentDimKey];

  const allApplicableQuestions = DIMENSION_KEYS.flatMap(
    (k) => questionsByDimension[k]
  );
  const totalCount = allApplicableQuestions.length;
  const answeredCount = allApplicableQuestions.filter(
    (q) => answers[q.id]?.numericValue != null
  ).length;

  function updateAnswer(
    questionId: string,
    dimensionKey: DimensionKey,
    patch: Partial<AssessmentAnswerInput>
  ) {
    setAnswers((prev) => {
      const existing = prev[questionId] ?? {
        questionId,
        dimensionKey,
        confidenceSelfRating: "medium" as const,
      };
      return {
        ...prev,
        [questionId]: {
          ...existing,
          ...patch,
          questionId,
          dimensionKey,
        },
      };
    });
    if (saveMessage) setSaveMessage(null);
  }

  async function persistAnswers(): Promise<boolean> {
    const payload = Object.values(answers);
    if (payload.length === 0) return true;

    setSaving(true);
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/assessments/${assessmentId}/answers`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: payload }),
      });
      if (!res.ok) {
        const d = await res.json();
        setErrorMessage(d.error || "Unable to save draft answers.");
        return false;
      }
      setSaveMessage(
        `Saved ${payload.length} response(s) at ${new Date().toLocaleTimeString()}`
      );
      return true;
    } catch {
      setErrorMessage("Network error while saving draft.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function goToStep(nextIndex: number) {
    await persistAnswers();
    setStepIndex(nextIndex);
    setTimeout(() => {
      stepHeadingRef.current?.focus();
    }, 0);
  }

  async function handleSubmitAssessment() {
    setErrorMessage(null);
    const saved = await persistAnswers();
    if (!saved) return;

    if (answeredCount === 0) {
      setErrorMessage("Please answer at least one diagnostic indicator before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/assessments/${assessmentId}/submit`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || "Failed to score assessment.");
        return;
      }
      router.push(`/assessments/${assessmentId}/results`);
      router.refresh();
    } catch {
      setErrorMessage("Network error while submitting assessment.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-5 py-12 space-y-8">
      <header className="space-y-3 border-b border-[var(--border-hairline)] pb-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold">
            {organizationName} · Adaptive X-Ray ({headcountBand} employees)
          </p>
          <span className="font-mono text-xs text-[var(--ink-muted)]">
            {answeredCount}/{totalCount} indicators answered
          </span>
        </div>
        <h1 className="font-serif text-3xl font-semibold">
          Organizational Diagnostic Intake
        </h1>

        <nav aria-label="Assessment Dimensions">
          <ol className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-2">
            {DIMENSION_KEYS.map((key, idx) => {
              const isCurrent = idx === stepIndex;
              const dimQs = questionsByDimension[key];
              const dimAnswered = dimQs.filter(
                (q) => answers[q.id]?.numericValue != null
              ).length;

              return (
                <li key={key}>
                  <button
                    type="button"
                    aria-current={isCurrent ? "step" : undefined}
                    onClick={() => goToStep(idx)}
                    className={`w-full text-left px-3 py-2.5 rounded-md border text-xs transition-colors cursor-pointer ${
                      isCurrent
                        ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white font-semibold"
                        : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
                    }`}
                  >
                    <span className="block font-mono">0{idx + 1}</span>
                    <span className="block truncate">
                      {DIMENSION_METADATA[key].shortLabel}
                    </span>
                    <span
                      className={`block font-mono text-[11px] ${
                        isCurrent ? "text-blue-100" : "text-[var(--ink-muted)]"
                      }`}
                    >
                      {dimAnswered}/{dimQs.length}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      </header>

      <div aria-live="polite" className="space-y-2">
        {saveMessage && (
          <p
            role="status"
            className="text-xs font-mono text-emerald-800 bg-emerald-50 border border-emerald-200 rounded px-3 py-2"
          >
            {saveMessage}
          </p>
        )}
        {errorMessage && (
          <p
            role="alert"
            className="text-sm text-red-800 bg-red-50 border border-red-200 rounded px-3.5 py-2.5"
          >
            {errorMessage}
          </p>
        )}
      </div>

      <section className="space-y-6">
        <div>
          <h2
            ref={stepHeadingRef}
            tabIndex={-1}
            className="font-serif text-2xl font-semibold focus:outline-none"
          >
            Dimension {stepIndex + 1} of {DIMENSION_KEYS.length}:{" "}
            {currentMeta.label}
          </h2>
          <p className="text-sm text-[var(--ink-secondary)] mt-1">
            {currentMeta.description}
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (stepIndex < DIMENSION_KEYS.length - 1) {
              goToStep(stepIndex + 1);
            } else {
              handleSubmitAssessment();
            }
          }}
          className="space-y-6"
        >
          {currentQuestions.map((q, qIdx) => {
            const currentVal = answers[q.id]?.numericValue ?? null;
            const currentConf =
              answers[q.id]?.confidenceSelfRating ?? "medium";
            const currentText = answers[q.id]?.textEvidence ?? "";

            return (
              <fieldset
                key={q.id}
                className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-6 space-y-4"
              >
                <legend className="text-base font-semibold text-[var(--ink-primary)] px-1">
                  {qIdx + 1}. {q.prompt}
                </legend>
                <p className="text-xs text-[var(--ink-muted)]">{q.helperText}</p>

                <div className="grid gap-2">
                  {([1, 2, 3, 4, 5] as const).map((score) => {
                    const inputId = `${q.id}_opt_${score}`;
                    const selected = currentVal === score;
                    return (
                      <label
                        key={score}
                        htmlFor={inputId}
                        className={`flex items-start gap-3 p-3 rounded-md border text-sm cursor-pointer transition-colors ${
                          selected
                            ? "border-[var(--accent-primary)] bg-blue-50/40 font-medium"
                            : "border-[var(--border-hairline)] hover:bg-[var(--bg-canvas)]"
                        }`}
                      >
                        <input
                          id={inputId}
                          type="radio"
                          name={q.id}
                          value={score}
                          checked={selected}
                          onChange={() =>
                            updateAnswer(q.id, q.dimensionKey, {
                              numericValue: score,
                              selectedOption: q.scaleLabels[score],
                            })
                          }
                          className="mt-1 accent-[var(--accent-primary)]"
                        />
                        <span>
                          <span className="font-mono font-semibold mr-2">
                            [{score}/5]
                          </span>
                          {q.scaleLabels[score]}
                        </span>
                      </label>
                    );
                  })}
                </div>

                <div className="grid gap-4 sm:grid-cols-3 pt-2 border-t border-[var(--border-hairline)]">
                  <div className="sm:col-span-2 flex flex-col gap-1">
                    <label
                      htmlFor={`${q.id}_evidence`}
                      className="text-xs font-semibold text-[var(--ink-secondary)]"
                    >
                      {q.evidencePrompt}
                    </label>
                    <textarea
                      id={`${q.id}_evidence`}
                      name={`${q.id}_evidence`}
                      rows={2}
                      value={currentText}
                      onChange={(e) =>
                        updateAnswer(q.id, q.dimensionKey, {
                          textEvidence: e.target.value,
                        })
                      }
                      className="px-3 py-2 text-sm border border-[var(--border-strong)] rounded-md bg-white"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor={`${q.id}_conf`}
                      className="text-xs font-semibold text-[var(--ink-secondary)]"
                    >
                      Your certainty on this answer
                    </label>
                    <select
                      id={`${q.id}_conf`}
                      name={`${q.id}_conf`}
                      value={currentConf}
                      onChange={(e) =>
                        updateAnswer(q.id, q.dimensionKey, {
                          confidenceSelfRating: e.target.value as
                            | "high"
                            | "medium"
                            | "low",
                        })
                      }
                      className="px-3 py-2 text-sm border border-[var(--border-strong)] rounded-md bg-white"
                    >
                      <option value="high">High (direct observation)</option>
                      <option value="medium">Medium (general view)</option>
                      <option value="low">Low (estimate / uncertain)</option>
                    </select>
                  </div>
                </div>
              </fieldset>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={stepIndex === 0}
                onClick={() => goToStep(stepIndex - 1)}
                className="min-h-[48px] px-4 py-2.5 text-sm font-semibold border border-[var(--border-strong)] bg-[var(--bg-surface)] rounded-md cursor-pointer disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={persistAnswers}
                disabled={saving}
                className="min-h-[48px] px-4 py-2.5 text-sm font-semibold border border-[var(--border-strong)] bg-[var(--bg-subtle)] rounded-md cursor-pointer"
              >
                {saving ? "Saving..." : "Save Draft"}
              </button>
            </div>

            {stepIndex < DIMENSION_KEYS.length - 1 ? (
              <button
                type="submit"
                className="min-h-[48px] px-6 py-2.5 text-sm font-semibold text-white bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] rounded-md cursor-pointer"
              >
                Save & Next Dimension →
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[48px] px-6 py-2.5 text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-md cursor-pointer disabled:opacity-60"
              >
                {submitting
                  ? "Scoring Diagnostic..."
                  : "Submit & Compute Organization X-Ray"}
              </button>
            )}
          </div>
        </form>
      </section>
    </div>
  );
}
