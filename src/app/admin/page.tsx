import { redirect } from "next/navigation";
import { Suspense } from "react";
import {
  computeFunnelAndEconomics,
  listImprovementProposals,
} from "@/lib/agents/autonomous-ops";
import { getCurrentSession, isAdminEmail } from "@/lib/auth/session";
import {
  getAdminTelemetrySummary,
  isSupabaseConfigured,
} from "@/lib/db/repository";
import {
  computeBusinessAnalytics,
  listRecentLeads,
} from "@/lib/crm/leads-repository";
import { OpsConsoleClient } from "@/components/OpsConsoleClient";

async function AdminContent() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/auth/sign-in");
  }
  if (!isAdminEmail(session.email)) {
    redirect("/dashboard");
  }

  const telemetry = getAdminTelemetrySummary();
  const funnel = computeFunnelAndEconomics();
  const business = computeBusinessAnalytics();
  const recentLeads = listRecentLeads(20);
  const proposals = listImprovementProposals();
  const mode = isSupabaseConfigured()
    ? "Supabase PostgreSQL + RLS"
    : "Local SQLite Dev Store";

  return (
    <div className="max-w-[76rem] mx-auto px-5 py-12 space-y-10">
      <header className="space-y-2 border-b border-[var(--border-hairline)] pb-6">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)]">
          Internal Operations &amp; Autonomous Telemetry
        </p>
        <h1 className="font-serif text-3xl font-semibold">
          ORGX Operations Console
        </h1>
        <p className="text-sm text-[var(--ink-secondary)]">
          Active Persistence Mode:{" "}
          <span className="font-mono font-semibold">{mode}</span>
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold">
          Platform &amp; Unit Economics Telemetry
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Users", value: telemetry.totalUsers },
            { label: "Organizations", value: telemetry.totalOrganizations },
            { label: "Paid Orgs", value: telemetry.paidOrganizations },
            {
              label: "Free-to-Paid",
              value: `${funnel.freeToPaidConversionPct}%`,
            },
            { label: "Revenue (USD)", value: `$${telemetry.totalRevenueUsd.toFixed(2)}` },
            {
              label: "Completion Rate",
              value: `${funnel.completionRatePct}%`,
            },
            {
              label: "Avg Score",
              value:
                telemetry.averageScore != null
                  ? `${telemetry.averageScore}/100`
                  : "—",
            },
            { label: "Agent Runs", value: telemetry.totalAgentRuns },
            { label: "QA Rejections", value: telemetry.qaRejections },
            {
              label: "AI Cost / Assessment",
              value: `$${funnel.aiCostPerAssessmentUsd.toFixed(4)}`,
            },
            {
              label: "Est. Gross Margin",
              value:
                funnel.estimatedGrossMarginPct != null
                  ? `${funnel.estimatedGrossMarginPct}%`
                  : "—",
            },
            { label: "Emails Logged", value: telemetry.emailsLogged },
          ].map((card) => (
            <div
              key={card.label}
              className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg p-5"
            >
              <p className="font-mono text-xs uppercase text-[var(--ink-muted)]">
                {card.label}
              </p>
              <p className="font-mono text-2xl font-semibold mt-1">
                {card.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-serif text-xl font-semibold">
          Value Chain &amp; Lead Conversion Analytics
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Health Check Starts", value: business.freeAssessmentStarts },
            { label: "Health Check Completions", value: business.freeAssessmentCompletions },
            { label: "Email Capture Rate", value: `${business.emailCaptureRatePct}%` },
            { label: "Marketing Consent Rate", value: `${business.marketingConsentRatePct}%` },
            { label: "MRR (USD)", value: `$${business.mrrUsd}` },
            { label: "ARR (USD)", value: `$${business.arrUsd}` },
            { label: "Revenue / Customer", value: `$${business.revenuePerCustomerUsd}` },
            { label: "Report Success Rate", value: `${business.reportGenerationSuccessPct}%` },
          ].map((m) => (
            <div
              key={m.label}
              className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg p-4"
            >
              <p className="font-mono text-[11px] uppercase text-[var(--ink-muted)]">
                {m.label}
              </p>
              <p className="font-mono text-xl font-semibold mt-1">{m.value}</p>
            </div>
          ))}
        </div>

        <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg p-5 space-y-3">
          <p className="font-mono text-xs uppercase text-[var(--ink-muted)]">
            CRM Lead Qualification Pipeline ({recentLeads.length} recent)
          </p>
          {recentLeads.length === 0 ? (
            <p className="text-sm text-[var(--ink-secondary)]">
              No Free Health Check leads captured yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] font-mono uppercase text-[var(--ink-muted)]">
                    <th className="py-2 pr-3">Company</th>
                    <th className="py-2 pr-3">Email</th>
                    <th className="py-2 pr-3">Size</th>
                    <th className="py-2 pr-3">Score</th>
                    <th className="py-2 pr-3">Fit</th>
                    <th className="py-2 pr-3">Stage</th>
                    <th className="py-2">Consent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {recentLeads.map((lead) => (
                    <tr key={lead.id}>
                      <td className="py-2 pr-3 font-semibold">{lead.companyName}</td>
                      <td className="py-2 pr-3 font-mono">{lead.email}</td>
                      <td className="py-2 pr-3">{lead.companySize}</td>
                      <td className="py-2 pr-3 font-mono">
                        {lead.preliminaryScore ?? "—"}
                      </td>
                      <td className="py-2 pr-3 font-mono">{lead.qualificationTier}</td>
                      <td className="py-2 pr-3 font-mono">{lead.funnelStage}</td>
                      <td className="py-2 font-mono">
                        {lead.unsubscribed
                          ? "unsubscribed"
                          : lead.marketingConsent
                          ? "opted-in"
                          : "transactional-only"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <OpsConsoleClient initialProposals={proposals} />

      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold">Recent Audit Trail</h2>
        <div className="overflow-x-auto border border-[var(--border-hairline)] rounded-lg bg-[var(--bg-surface)]">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-xs uppercase text-[var(--ink-muted)] bg-[var(--bg-subtle)]">
                <th scope="col" className="px-4 py-3">
                  Action
                </th>
                <th scope="col" className="px-4 py-3">
                  Resource
                </th>
                <th scope="col" className="px-4 py-3">
                  Timestamp
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {telemetry.recentAuditLogs.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-4 text-[var(--ink-muted)]">
                    No audit events logged yet.
                  </td>
                </tr>
              ) : (
                telemetry.recentAuditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-4 py-3 font-mono text-xs">{log.action}</td>
                    <td className="px-4 py-3 font-mono text-xs">
                      {log.resourceType}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[var(--ink-muted)]">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[76rem] mx-auto px-5 py-12 text-sm text-[var(--ink-muted)]">
          Loading operations console...
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
