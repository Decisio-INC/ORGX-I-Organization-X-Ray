"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ImprovementProposalRecord } from "@/lib/agents/autonomous-ops";

export function OpsConsoleClient({
  initialProposals,
}: {
  initialProposals: ImprovementProposalRecord[];
}) {
  const router = useRouter();
  const [running, setRunning] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  async function handleRunCycle() {
    setRunning(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/admin/ops-cycle", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setStatusMsg(
          `Autonomous ops cycle completed: ${data.createdProposals?.length ?? 0} proposal(s) queued for review.`
        );
        router.refresh();
      }
    } finally {
      setRunning(false);
    }
  }

  async function handleDecision(
    proposalId: string,
    status: "approved" | "dismissed"
  ) {
    setUpdatingId(proposalId);
    try {
      const res = await fetch("/api/admin/proposals", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ proposalId, status }),
      });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-semibold">
            Autonomous Operations &amp; Improvement Proposals
          </h2>
          <p className="text-xs text-[var(--ink-muted)]">
            Bounded internal agents monitor funnel metrics, QA rejections, and
            research topics; changes require founder approval.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRunCycle}
          disabled={running}
          className="px-4 py-2 text-xs font-semibold text-white bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] rounded-md cursor-pointer disabled:opacity-60"
        >
          {running ? "Running Ops Agents..." : "Run Autonomous Ops Cycle"}
        </button>
      </div>

      {statusMsg && (
        <p
          role="status"
          className="text-xs font-mono text-emerald-800 bg-emerald-50 border border-emerald-200 rounded px-3 py-2"
        >
          {statusMsg}
        </p>
      )}

      {initialProposals.length === 0 ? (
        <p className="text-sm text-[var(--ink-secondary)]">
          No improvement proposals generated yet. Run an autonomous ops cycle to
          analyze current telemetry.
        </p>
      ) : (
        <div className="space-y-3">
          {initialProposals.map((p) => (
            <article
              key={p.id}
              className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg p-5 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                  <span className="px-2 py-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
                    {p.sourceAgent}
                  </span>
                  <span className="text-[var(--ink-muted)]">{p.category}</span>
                  <span
                    className={`px-2 py-0.5 rounded border ${
                      p.status === "approved"
                        ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                        : p.status === "dismissed"
                          ? "bg-slate-100 text-slate-600 border-slate-200"
                          : "bg-amber-50 text-amber-800 border-amber-200"
                    }`}
                  >
                    {p.status}
                  </span>
                </div>
                {p.status === "pending_review" && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={updatingId === p.id}
                      onClick={() => handleDecision(p.id, "approved")}
                      className="px-2.5 py-1 text-xs font-semibold text-white bg-emerald-800 rounded cursor-pointer"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={updatingId === p.id}
                      onClick={() => handleDecision(p.id, "dismissed")}
                      className="px-2.5 py-1 text-xs font-semibold border border-[var(--border-strong)] rounded cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
              <h3 className="font-semibold text-sm text-[var(--ink-primary)]">
                {p.title}
              </h3>
              <p className="text-xs text-[var(--ink-secondary)]">
                <strong>Rationale:</strong> {p.rationale}
              </p>
              <p className="text-xs text-[var(--ink-secondary)]">
                <strong>Suggested Action:</strong> {p.suggestedAction}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
