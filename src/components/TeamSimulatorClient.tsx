"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import {
  APPROVAL_POLICIES,
  APPROVAL_POLICY_LABELS,
  TEAM_DOMAINS,
  TEAM_DOMAIN_LABELS,
  TeamSimulationRecord,
} from "@/lib/team-simulator/types";

interface OrgOption {
  id: string;
  name: string;
}

export function TeamSimulatorClient({
  organizations,
  initialSimulations,
  isAuthenticated,
}: {
  organizations: OrgOption[];
  initialSimulations: TeamSimulationRecord[];
  isAuthenticated: boolean;
}) {
  const router = useRouter();
  const [organizationId, setOrganizationId] = useState(
    organizations[0]?.id ?? ""
  );
  const [teamName, setTeamName] = useState("Core Operations Pod");
  const [teamDomain, setTeamDomain] = useState<string>("customer_operations");
  const [humanCount, setHumanCount] = useState(4);
  const [agentCount, setAgentCount] = useState(3);
  const [approvalPolicy, setApprovalPolicy] = useState<string>(
    "exception_based_gates"
  );
  const [weeklyTaskVolume, setWeeklyTaskVolume] = useState(600);
  const [exceptionRatePct, setExceptionRatePct] = useState(18);
  const [workflowComplexity, setWorkflowComplexity] = useState<
    "low" | "medium" | "high"
  >("medium");

  const [simulations, setSimulations] =
    useState<TeamSimulationRecord[]>(initialSimulations);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/team-simulator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationId,
          teamName,
          teamDomain,
          humanCount: Number(humanCount),
          agentCount: Number(agentCount),
          approvalPolicy,
          weeklyTaskVolume: Number(weeklyTaskVolume),
          exceptionRatePct: Number(exceptionRatePct),
          workflowComplexity,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to run simulation.");
        return;
      }
      setSimulations((prev) => [data.simulation, ...prev]);
      router.refresh();
    } catch {
      setError("Network error while running team simulation.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-8 space-y-4">
        <h2 className="font-serif text-2xl font-semibold">
          Sign in to simulate human-agent team configurations
        </h2>
        <p className="text-sm text-[var(--ink-secondary)]">
          Model throughput gains, human review load, escalation risk, and
          responsibility splits before deploying multi-agent workflows into a
          team.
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
          Create an organization profile first to simulate team topologies.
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
        <h2 id="sim-heading" className="font-serif text-2xl font-semibold">
          Configure Human-Agent Team Scenario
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
          action="/api/team-simulator"
          aria-labelledby="sim-heading"
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="ts-org" className="text-sm font-semibold">
                Organization
              </label>
              <select
                id="ts-org"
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

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ts-name" className="text-sm font-semibold">
                Team / Pod Name
              </label>
              <input
                id="ts-name"
                type="text"
                required
                minLength={2}
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ts-domain" className="text-sm font-semibold">
                Operational Domain
              </label>
              <select
                id="ts-domain"
                value={teamDomain}
                onChange={(e) => setTeamDomain(e.target.value)}
                className="px-3 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
              >
                {TEAM_DOMAINS.map((d) => (
                  <option key={d} value={d}>
                    {TEAM_DOMAIN_LABELS[d]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="ts-humans" className="text-sm font-semibold">
                Humans (1–50)
              </label>
              <input
                id="ts-humans"
                type="number"
                min={1}
                max={50}
                value={humanCount}
                onChange={(e) => setHumanCount(Number(e.target.value))}
                className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white font-mono"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ts-agents" className="text-sm font-semibold">
                Specialist Agents (0–20)
              </label>
              <input
                id="ts-agents"
                type="number"
                min={0}
                max={20}
                value={agentCount}
                onChange={(e) => setAgentCount(Number(e.target.value))}
                className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white font-mono"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ts-volume" className="text-sm font-semibold">
                Weekly Task Volume
              </label>
              <input
                id="ts-volume"
                type="number"
                min={10}
                max={5000}
                value={weeklyTaskVolume}
                onChange={(e) => setWeeklyTaskVolume(Number(e.target.value))}
                className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white font-mono"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ts-exception" className="text-sm font-semibold">
                Exception Rate (%)
              </label>
              <input
                id="ts-exception"
                type="number"
                min={1}
                max={60}
                value={exceptionRatePct}
                onChange={(e) => setExceptionRatePct(Number(e.target.value))}
                className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white font-mono"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="ts-policy" className="text-sm font-semibold">
                Approval &amp; Governance Policy
              </label>
              <select
                id="ts-policy"
                value={approvalPolicy}
                onChange={(e) => setApprovalPolicy(e.target.value)}
                className="px-3 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
              >
                {APPROVAL_POLICIES.map((p) => (
                  <option key={p} value={p}>
                    {APPROVAL_POLICY_LABELS[p]}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ts-complexity" className="text-sm font-semibold">
                Workflow Complexity
              </label>
              <select
                id="ts-complexity"
                value={workflowComplexity}
                onChange={(e) =>
                  setWorkflowComplexity(
                    e.target.value as "low" | "medium" | "high"
                  )
                }
                className="px-3 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
              >
                <option value="low">Low (Rule-bound &amp; repetitive)</option>
                <option value="medium">Medium (Structured with edge cases)</option>
                <option value="high">High (Ambiguous &amp; multi-system)</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="min-h-[48px] px-6 py-3 text-sm font-semibold text-white bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] rounded-md cursor-pointer disabled:opacity-60"
          >
            {submitting
              ? "Simulating Team Dynamics..."
              : "Run Human-Agent Team Simulation"}
          </button>
        </form>
      </section>

      {simulations.length > 0 && (
        <section className="space-y-6">
          {(() => {
            const latest = simulations[0];
            return (
              <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-6 md:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
                  <div>
                    <span className="font-mono text-xs uppercase text-[var(--accent-primary)] font-semibold">
                      {TEAM_DOMAIN_LABELS[latest.teamDomain]} · {latest.humanCount} Humans +{" "}
                      {latest.agentCount} Agents
                    </span>
                    <h2 className="font-serif text-2xl font-semibold mt-1">
                      {latest.teamName}
                    </h2>
                  </div>
                  <span className="font-mono text-xs text-[var(--ink-muted)]">
                    {latest.modelVersion}
                  </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    {
                      label: "Net Throughput Delta",
                      val: `${latest.throughputGainPct >= 0 ? "+" : ""}${latest.throughputGainPct}%`,
                    },
                    {
                      label: "Human Review Load",
                      val: `${latest.humanReviewLoadHours} hrs/wk`,
                    },
                    {
                      label: "Escalation Risk",
                      val: `${latest.escalationRiskScore}/100`,
                    },
                    {
                      label: "Coordination Overhead",
                      val: `${latest.coordinationOverheadPct}%`,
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

                {latest.failureModes.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="font-mono text-xs uppercase text-amber-900 font-semibold">
                      Simulated Failure Modes &amp; Bottleneck Risks
                    </h3>
                    <div className="grid gap-3 md:grid-cols-2">
                      {latest.failureModes.map((fm) => (
                        <div
                          key={fm.code}
                          className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-xs space-y-1"
                        >
                          <p className="font-mono font-semibold text-amber-900">
                            [{fm.severity.toUpperCase()}] {fm.title}
                          </p>
                          <p className="text-[var(--ink-primary)]">
                            {fm.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="overflow-x-auto border border-[var(--border-hairline)] rounded-lg">
                  <table className="w-full text-left border-collapse text-xs">
                    <caption className="px-4 py-2.5 text-left font-mono uppercase text-[var(--ink-muted)] bg-[var(--bg-subtle)] border-b border-[var(--border-hairline)]">
                      Simulated Human-Agent Responsibility Matrix
                    </caption>
                    <thead>
                      <tr className="border-b border-[var(--border-hairline)] text-[var(--ink-muted)] uppercase">
                        <th scope="col" className="px-4 py-2.5">Workflow Stage</th>
                        <th scope="col" className="px-4 py-2.5">Human Owner</th>
                        <th scope="col" className="px-4 py-2.5">Agent Role</th>
                        <th scope="col" className="px-4 py-2.5">Approval Boundary</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-hairline)]">
                      {latest.responsibilityMatrix.map((row) => (
                        <tr key={row.workflowStage}>
                          <th scope="row" className="px-4 py-2.5 font-semibold">
                            {row.workflowStage}
                          </th>
                          <td className="px-4 py-2.5">{row.humanOwner}</td>
                          <td className="px-4 py-2.5 text-[var(--accent-primary)]">
                            {row.agentRole}
                          </td>
                          <td className="px-4 py-2.5">{row.approvalRule}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-lg p-5 space-y-1.5 text-xs">
                  <h3 className="font-mono uppercase text-[var(--ink-muted)] font-semibold">
                    Simulation Operating Recommendations
                  </h3>
                  <ul className="list-disc pl-5 space-y-1 text-[var(--ink-secondary)]">
                    {latest.operatingRecommendations.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })()}
        </section>
      )}
    </div>
  );
}
