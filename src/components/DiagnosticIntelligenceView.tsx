import {
  AgentRunRecord,
  CanonicalDiagnosticObject,
} from "@/lib/domain/types";

export function DiagnosticIntelligenceSections({
  diagnostic,
  agentRuns,
}: {
  diagnostic: CanonicalDiagnosticObject;
  agentRuns?: AgentRunRecord[];
}) {
  return (
    <div className="space-y-12">
      {diagnostic.executiveSummary && (
        <section className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-6 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-xl font-semibold">
              Executive Synthesis
            </h2>
            {diagnostic.qaSummary && (
              <span
                className={`font-mono text-xs px-2.5 py-0.5 rounded border ${
                  diagnostic.qaSummary.passed
                    ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                    : "bg-amber-50 text-amber-800 border-amber-200"
                }`}
              >
                QA Gate: {diagnostic.qaSummary.passed ? "VERIFIED" : "FILTERED"} ·{" "}
                {diagnostic.qaSummary.verifiedEvidenceLinks} evidence links
              </span>
            )}
          </div>
          <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
            {diagnostic.executiveSummary}
          </p>
        </section>
      )}

      {diagnostic.targetOperatingModel && (
        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-semibold">
            Target Operating Model & Human-Agent Design
          </h2>
          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-6 grid gap-6 md:grid-cols-2">
            <div className="space-y-3">
              <div>
                <p className="font-mono text-xs uppercase text-[var(--ink-muted)]">
                  Transition Path
                </p>
                <p className="text-sm mt-1">
                  <span className="font-mono bg-[var(--bg-subtle)] px-2 py-0.5 rounded">
                    {diagnostic.targetOperatingModel.currentPattern}
                  </span>{" "}
                  →{" "}
                  <strong className="text-[var(--accent-primary)]">
                    {diagnostic.targetOperatingModel.recommendedPattern}
                  </strong>
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold mb-1.5">
                  Core Structural Shifts
                </h3>
                <ul className="list-disc pl-5 text-sm text-[var(--ink-secondary)] space-y-1">
                  {diagnostic.targetOperatingModel.structuralShifts.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-lg p-5 space-y-2">
              <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                Human-Agent Operating Boundaries
              </h3>
              <ul className="list-disc pl-5 text-sm text-[var(--ink-secondary)] space-y-1.5">
                {diagnostic.targetOperatingModel.humanAgentBoundaries.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {diagnostic.automationOpportunities &&
        diagnostic.automationOpportunities.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold">
              AI & Automation Opportunities
            </h2>
            <div className="grid gap-4 md:grid-cols-3">
              {diagnostic.automationOpportunities.map((opp) => (
                <article
                  key={opp.id}
                  className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg p-5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 font-mono text-xs">
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-900 border border-blue-200">
                        Suitability {opp.suitabilityScore}/100
                      </span>
                      <span className="text-[var(--ink-muted)]">
                        ~{opp.estimatedHoursSavedWeekly}h/wk
                      </span>
                    </div>
                    <h3 className="font-semibold text-[var(--ink-primary)]">
                      {opp.workflowName}
                    </h3>
                    <p className="text-xs font-mono text-[var(--accent-primary)]">
                      {opp.agentPattern}
                    </p>
                    <p className="text-xs text-[var(--ink-secondary)]">
                      <strong>Assumptions:</strong> {opp.assumptions}
                    </p>
                  </div>
                  <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded p-2">
                    <strong>Governance:</strong> {opp.governanceRisks}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}

      {diagnostic.transformationRoadmap &&
        diagnostic.transformationRoadmap.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold">
              30 / 60 / 90-Day Transformation Roadmap
            </h2>
            <div className="grid gap-4 md:grid-cols-3">
              {diagnostic.transformationRoadmap.map((phase) => (
                <div
                  key={phase.horizon}
                  className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg p-5 space-y-3"
                >
                  <span className="font-mono text-xs font-semibold uppercase px-2 py-0.5 rounded bg-[var(--accent-primary)] text-white">
                    {phase.horizon.replace("_", "-").toUpperCase()}
                  </span>
                  <h3 className="font-semibold text-sm text-[var(--ink-primary)]">
                    {phase.objective}
                  </h3>
                  <ul className="list-disc pl-4 text-xs text-[var(--ink-secondary)] space-y-1">
                    {phase.initiatives.map((init) => (
                      <li key={init}>{init}</li>
                    ))}
                  </ul>
                  <div className="pt-2 border-t border-[var(--border-hairline)]">
                    <p className="font-mono text-[11px] uppercase text-[var(--ink-muted)] mb-1">
                      Success Signals
                    </p>
                    <ul className="text-xs text-[var(--ink-secondary)] space-y-0.5">
                      {phase.successMetrics.map((m) => (
                        <li key={m}>• {m}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

      {agentRuns && agentRuns.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-serif text-2xl font-semibold">
            Agent Execution & QA Audit Trail
          </h2>
          <div className="overflow-x-auto border border-[var(--border-hairline)] rounded-lg bg-[var(--bg-surface)]">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] uppercase text-[var(--ink-muted)] bg-[var(--bg-subtle)]">
                  <th scope="col" className="px-4 py-2.5">Agent</th>
                  <th scope="col" className="px-4 py-2.5">Model</th>
                  <th scope="col" className="px-4 py-2.5">Status</th>
                  <th scope="col" className="px-4 py-2.5">Tokens (In/Out)</th>
                  <th scope="col" className="px-4 py-2.5">Latency</th>
                  <th scope="col" className="px-4 py-2.5">Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)] font-mono">
                {agentRuns.map((run) => (
                  <tr key={run.id}>
                    <th scope="row" className="px-4 py-2.5 font-semibold text-[var(--ink-primary)]">
                      {run.agentName}
                    </th>
                    <td className="px-4 py-2.5">{run.modelName}</td>
                    <td className="px-4 py-2.5 uppercase">{run.status}</td>
                    <td className="px-4 py-2.5">
                      {run.inputTokens} / {run.outputTokens}
                    </td>
                    <td className="px-4 py-2.5">{run.latencyMs}ms</td>
                    <td className="px-4 py-2.5">${run.costUsd.toFixed(6)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
