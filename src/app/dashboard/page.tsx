import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentSession } from "@/lib/auth/session";
import {
  listAssessmentsForUser,
  listOrganizationsForUser,
} from "@/lib/db/repository";
import {
  PlanUpgradeSelector,
  StartAssessmentButton,
} from "@/components/DashboardActions";
import { bandStyles } from "@/components/DiagnosticCharts";

async function DashboardContent() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/auth/sign-in");
  }

  const orgs = listOrganizationsForUser(session.userId);
  const assessments = listAssessmentsForUser(session.userId);

  return (
    <div className="max-w-[76rem] mx-auto px-5 py-12 space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-6">
        <div className="space-y-1">
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)]">
            Customer Workspace
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold">
            Welcome, {session.fullName}
          </h1>
          <p className="text-sm text-[var(--ink-secondary)]">
            Manage your organization profiles, resume draft diagnostics, and
            inspect completed X-Ray reports.
          </p>
        </div>

        <Link
          href="/onboarding"
          className="px-4 py-2.5 text-sm font-semibold text-[var(--ink-primary)] bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-md hover:bg-[var(--bg-subtle)]"
        >
          + Add Organization
        </Link>
      </header>

      <section className="space-y-3">
        <h2 className="font-serif text-xl font-semibold">
          Organizational Intelligence Suite (8 Modules)
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { num: "01", name: "ORGX — Organization X-Ray", href: "/product", desc: "6-dimension core diagnostic" },
            { num: "02", name: "Future of Work Radar", href: "/radar", desc: "Foresight & org signals" },
            { num: "03", name: "Video-to-Intelligence", href: "/media-intelligence", desc: "Media & keynote extraction" },
            { num: "04", name: "AI Readiness Assessment", href: "/ai-readiness", desc: "5-pillar agent readiness" },
            { num: "05", name: "AI Organization Designer", href: "/org-designer", desc: "3 target operating models" },
            { num: "06", name: "Human-Agent Team Sim", href: "/team-simulator", desc: "Ratios & approval bottlenecks" },
            { num: "07", name: "AI Automation ROI Calc", href: "/roi-calculator", desc: "Year-1 ROI & sensitivity" },
            { num: "08", name: "Strategic Futures Sim", href: "/futures-simulator", desc: "Resilience & stress scenarios" },
          ].map((mod) => (
            <Link
              key={mod.num}
              href={mod.href}
              className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:border-[var(--accent-primary)] rounded-lg p-3.5 transition-colors block"
            >
              <span className="font-mono text-[11px] text-[var(--accent-primary)] font-semibold">
                MODULE {mod.num}
              </span>
              <p className="font-semibold text-sm text-[var(--ink-primary)] mt-0.5">
                {mod.name}
              </p>
              <p className="text-xs text-[var(--ink-muted)]">{mod.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-semibold">Organizations</h2>
        {orgs.length === 0 ? (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-8 text-center space-y-4">
            <p className="text-[var(--ink-secondary)]">
              You haven&apos;t created an organization profile yet.
            </p>
            <Link
              href="/onboarding"
              className="inline-block px-5 py-2.5 text-sm font-semibold text-white bg-[var(--accent-primary)] rounded-md"
            >
              Create Organization Profile
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {orgs.map(({ organization, profile, planTier }) => (
              <div
                key={organization.id}
                className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-lg">
                      {organization.name}
                    </h3>
                    <span className="font-mono text-xs uppercase px-2 py-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
                      Plan: {planTier}
                    </span>
                  </div>
                  {profile && (
                    <p className="text-sm text-[var(--ink-secondary)]">
                      {profile.industry} · {profile.headcountBand} employees ·{" "}
                      {profile.growthStage} · {profile.operatingModelType}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--border-hairline)]">
                  <PlanUpgradeSelector
                    organizationId={organization.id}
                    currentTier={planTier}
                  />
                  <StartAssessmentButton
                    organizationId={organization.id}
                    organizationName={organization.name}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-semibold">
          Assessment History
        </h2>
        {assessments.length === 0 ? (
          <p className="text-sm text-[var(--ink-secondary)]">
            No diagnostics run yet. Start an Organization X-Ray from one of your
            organizations above.
          </p>
        ) : (
          <div className="overflow-x-auto border border-[var(--border-hairline)] rounded-xl bg-[var(--bg-surface)]">
            <table className="w-full text-left border-collapse text-sm">
              <caption className="visually-hidden">
                Organization X-Ray assessment history
              </caption>
              <thead>
                <tr className="border-b border-[var(--border-hairline)] text-xs uppercase tracking-wider text-[var(--ink-muted)] bg-[var(--bg-subtle)]">
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Assessment
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Overall Score
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Coverage
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Methodology
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {assessments.map((a) => (
                  <tr key={a.id}>
                    <th scope="row" className="px-4 py-3.5 font-medium">
                      {a.title}
                    </th>
                    <td className="px-4 py-3.5 font-mono text-xs uppercase">
                      {a.status}
                    </td>
                    <td className="px-4 py-3.5 font-mono">
                      {a.overallScore != null && a.maturityBand ? (
                        <span className="inline-flex items-center gap-2">
                          <span className="font-semibold">
                            {a.overallScore}/100
                          </span>
                          <span
                            className={`text-xs px-2 py-0.5 rounded border ${bandStyles(
                              a.maturityBand
                            )}`}
                          >
                            {a.maturityBand}
                          </span>
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-mono">
                      {a.evidenceCoverage != null
                        ? `${a.evidenceCoverage}%`
                        : "—"}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs">
                      v{a.methodologyVersion}
                    </td>
                    <td className="px-4 py-3.5">
                      {a.status === "completed" ? (
                        <Link
                          href={`/assessments/${a.id}/results`}
                          className="font-semibold text-[var(--accent-primary)] hover:underline"
                        >
                          View Diagnostic →
                        </Link>
                      ) : (
                        <Link
                          href={`/assessments/${a.id}`}
                          className="font-semibold text-[var(--accent-primary)] hover:underline"
                        >
                          Resume Draft →
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[76rem] mx-auto px-5 py-12 text-sm text-[var(--ink-muted)]">
          Loading workspace...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
