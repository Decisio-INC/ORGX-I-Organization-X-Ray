import { randomUUID } from "node:crypto";
import { getSqliteDb } from "../db/sqlite-store";

export interface ImprovementProposalRecord {
  id: string;
  sourceAgent: string;
  category: "product_ux" | "quality_reliability" | "unit_economics" | "content_research";
  title: string;
  rationale: string;
  suggestedAction: string;
  requiresHumanApproval: boolean;
  status: "pending_review" | "approved" | "dismissed";
  createdAt: string;
}

export interface FunnelAndEconomicsMetrics {
  totalUsers: number;
  totalOrganizations: number;
  assessmentsStarted: number;
  assessmentsCompleted: number;
  completionRatePct: number;
  paidOrganizations: number;
  freeToPaidConversionPct: number;
  totalRevenueUsd: number;
  totalAiCostUsd: number;
  aiCostPerAssessmentUsd: number;
  estimatedGrossMarginPct: number | null;
  qaRejectionCount: number;
}

export function computeFunnelAndEconomics(): FunnelAndEconomicsMetrics {
  const db = getSqliteDb();

  const users = Number((db.prepare("select count(*) as c from users").get() as { c: number }).c);
  const orgs = Number((db.prepare("select count(*) as c from organizations").get() as { c: number }).c);
  const started = Number((db.prepare("select count(*) as c from assessments").get() as { c: number }).c);
  const completed = Number(
    (db.prepare("select count(*) as c from assessments where status = 'completed'").get() as { c: number }).c
  );
  const paid = Number(
    (db.prepare("select count(*) as c from subscriptions where plan_tier != 'free' and status = 'active'").get() as { c: number }).c
  );
  const revCents = Number(
    (db.prepare("select coalesce(sum(amount_cents), 0) as s from payments where status = 'succeeded'").get() as { s: number }).s
  );
  const aiCost = Number(
    (db.prepare("select coalesce(sum(cost_usd), 0) as s from agent_runs").get() as { s: number }).s
  );
  const qaRejections = Number(
    (db.prepare("select count(*) as c from agent_runs where status = 'rejected_qa'").get() as { c: number }).c
  );

  const revenueUsd = Math.round((revCents / 100) * 100) / 100;
  const completionRatePct = started > 0 ? Math.round((completed / started) * 1000) / 10 : 0;
  const freeToPaidConversionPct = orgs > 0 ? Math.round((paid / orgs) * 1000) / 10 : 0;
  const aiCostPerAssessmentUsd =
    completed > 0 ? Math.round((aiCost / completed) * 1_000_000) / 1_000_000 : 0;
  const estimatedGrossMarginPct =
    revenueUsd > 0 ? Math.round(((revenueUsd - aiCost) / revenueUsd) * 1000) / 10 : null;

  return {
    totalUsers: users,
    totalOrganizations: orgs,
    assessmentsStarted: started,
    assessmentsCompleted: completed,
    completionRatePct,
    paidOrganizations: paid,
    freeToPaidConversionPct,
    totalRevenueUsd: revenueUsd,
    totalAiCostUsd: Math.round(aiCost * 1_000_000) / 1_000_000,
    aiCostPerAssessmentUsd,
    estimatedGrossMarginPct,
    qaRejectionCount: qaRejections,
  };
}

export function listImprovementProposals(): ImprovementProposalRecord[] {
  const db = getSqliteDb();
  const rows = db
    .prepare(
      `select id, source_agent, category, title, rationale, suggested_action, requires_human_approval, status, created_at
       from improvement_proposals order by created_at desc limit 30`
    )
    .all() as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    id: String(r.id),
    sourceAgent: String(r.source_agent),
    category: r.category as ImprovementProposalRecord["category"],
    title: String(r.title),
    rationale: String(r.rationale),
    suggestedAction: String(r.suggested_action),
    requiresHumanApproval: Boolean(r.requires_human_approval),
    status: r.status as ImprovementProposalRecord["status"],
    createdAt: String(r.created_at),
  }));
}

export function updateProposalStatus(
  proposalId: string,
  status: "approved" | "dismissed"
): boolean {
  const db = getSqliteDb();
  const res = db
    .prepare(`update improvement_proposals set status = ? where id = ?`)
    .run(status, proposalId);
  return res.changes > 0;
}

export function runAutonomousOpsCycle(): {
  metrics: FunnelAndEconomicsMetrics;
  createdProposals: ImprovementProposalRecord[];
} {
  const metrics = computeFunnelAndEconomics();
  const db = getSqliteDb();
  const now = new Date().toISOString();

  const candidates: Array<
    Omit<ImprovementProposalRecord, "id" | "status" | "createdAt">
  > = [];

  // 1. ProductAnalyticsAgent
  if (metrics.assessmentsStarted > 0 && metrics.completionRatePct < 60) {
    candidates.push({
      sourceAgent: "ProductAnalyticsAgent",
      category: "product_ux",
      title: "Investigate Assessment Drop-Off Below 60% Hypothesis Target",
      rationale: `Observed completion rate is ${metrics.completionRatePct}% (${metrics.assessmentsCompleted}/${metrics.assessmentsStarted} started assessments), below the 60% hypothesis target.`,
      suggestedAction:
        "Audit unfinished draft assessments by dimension step to identify friction questions, then propose copy tightening for founder approval.",
      requiresHumanApproval: true,
    });
  } else {
    candidates.push({
      sourceAgent: "ProductAnalyticsAgent",
      category: "unit_economics",
      title: "Review Free-to-Paid Conversion Funnel & Explorer Value Hook",
      rationale: `Current funnel: ${metrics.totalUsers} users, ${metrics.assessmentsCompleted} completed diagnostics, ${metrics.freeToPaidConversionPct}% paid org conversion (AI cost/assessment: $${metrics.aiCostPerAssessmentUsd}).`,
      suggestedAction:
        "A/B test showing 1 prioritized recommendation preview on the free summary screen to lift Explorer ($49) upgrades.",
      requiresHumanApproval: true,
    });
  }

  // 2. QualityMonitoringAgent
  if (metrics.qaRejectionCount > 0) {
    candidates.push({
      sourceAgent: "QualityMonitoringAgent",
      category: "quality_reliability",
      title: "Inspect QA Gate Rejections in Specialist Agent Outputs",
      rationale: `${metrics.qaRejectionCount} specialist output(s) were filtered by QualityAssuranceAgent due to ungrounded evidence references or safety rules.`,
      suggestedAction:
        "Review recent agent_messages payloads for rejected runs and tighten prompt schema examples in specialists.ts.",
      requiresHumanApproval: true,
    });
  } else {
    candidates.push({
      sourceAgent: "QualityMonitoringAgent",
      category: "quality_reliability",
      title: "Telemetry Health Check: Zero QA Rejections Recorded",
      rationale: `All ${metrics.assessmentsCompleted} completed diagnostic pipelines passed QA evidence-grounding and policy gates.`,
      suggestedAction:
        "Maintain current bounded retry and Zod schema validation thresholds; schedule periodic synthetic org regression run.",
      requiresHumanApproval: false,
    });
  }

  // 3. ContentResearchAgent (strictly prohibits auto-publishing unverified claims)
  candidates.push({
    sourceAgent: "ContentResearchAgent",
    category: "content_research",
    title: "Draft Editorial Briefing: Resolving Founder Bottlenecks at 25–75 Headcount",
    rationale:
      "Target ICP (10–200 employee startups) frequently exhibits high declared role clarity alongside centralized CEO approval bottlenecks.",
    suggestedAction:
      "Prepare an evidence-grounded briefing draft for /insights based strictly on verified organizational systems literature (requires founder editorial sign-off before publishing).",
    requiresHumanApproval: true,
  });

  const insert = db.prepare(
    `insert into improvement_proposals (id, source_agent, category, title, rationale, suggested_action, requires_human_approval, status, created_at)
     values (?, ?, ?, ?, ?, ?, ?, 'pending_review', ?)`
  );

  const createdProposals: ImprovementProposalRecord[] = candidates.map((c) => {
    const record: ImprovementProposalRecord = {
      id: randomUUID(),
      ...c,
      status: "pending_review",
      createdAt: now,
    };
    insert.run(
      record.id,
      record.sourceAgent,
      record.category,
      record.title,
      record.rationale,
      record.suggestedAction,
      record.requiresHumanApproval ? 1 : 0,
      record.createdAt
    );
    return record;
  });

  return { metrics, createdProposals };
}
