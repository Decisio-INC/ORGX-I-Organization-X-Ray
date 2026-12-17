import { randomUUID } from "node:crypto";
import { getSqliteDb } from "../db/sqlite-store";
import { PLAN_CATALOG } from "../billing/plans";
import { sendTransactionalEmail } from "../email/mailer";
import { HealthCheckResult } from "../health-check/engine";

export type FunnelStage =
  | "ATTRACT"
  | "CAPTURE"
  | "DIAGNOSE"
  | "CONVERT"
  | "DELIVER"
  | "RETAIN"
  | "TRANSFORM"
  | "EXPAND";

export interface LeadRecord {
  id: string;
  email: string;
  fullName: string | null;
  companyName: string;
  companySize: string;
  industry: string;
  leadSource: string;
  funnelStage: FunnelStage;
  qualificationTier: string;
  productInterest: string;
  marketingConsent: boolean;
  consentTimestamp: string | null;
  unsubscribed: boolean;
  preliminaryScore: number | null;
  createdAt: string;
}

export interface EmailSequenceStep {
  id: string;
  leadId: string;
  stepDay: number;
  templateKey: string;
  subject: string;
  bodyPreview: string;
  requiresMarketingConsent: boolean;
  status: string;
  scheduledFor: string;
  sentAt: string | null;
}

export interface BusinessAnalyticsSummary {
  websiteVisitorEvents: number;
  freeAssessmentStarts: number;
  freeAssessmentCompletions: number;
  emailCaptureCount: number;
  emailCaptureRatePct: number;
  marketingConsentRatePct: number;
  paidCustomersCount: number;
  freeToPaidConversionPct: number;
  totalRevenueUsd: number;
  revenuePerCustomerUsd: number;
  mrrUsd: number;
  arrUsd: number;
  churnedSubscriptions: number;
  estimatedLtvUsd: number;
  estimatedCacUsd: number;
  aiCostPerDiagnosticUsd: number;
  grossMarginPct: number;
  reportGenerationSuccessPct: number;
  funnelBreakdown: Record<FunnelStage, number>;
}

function qualifyLead(companySize: string, preliminaryScore: number): string {
  const isTargetSize =
    companySize === "10-25" ||
    companySize === "26-75" ||
    companySize === "76-200";
  if (isTargetSize && preliminaryScore < 65) return "high_fit";
  if (isTargetSize || companySize === "200+") return "growth_fit";
  return "early_stage";
}

function buildDripSteps(params: {
  companyName: string;
  result: HealthCheckResult;
  marketingConsent: boolean;
  leadId: string;
}): Array<Omit<EmailSequenceStep, "id" | "leadId">> {
  const now = Date.now();
  const dayMs = 86_400_000;
  const f1 = params.result.topThreeFrictionSignals[0]?.signal ?? "Decision latency";
  const f2 = params.result.topThreeFrictionSignals[1]?.signal ?? "Coordination overhead";
  const f3 = params.result.topThreeFrictionSignals[2]?.signal ?? "Workflow standardization gaps";

  return [
    {
      stepDay: 0,
      templateKey: "hc_results_delivery",
      subject: `${params.companyName}: Your ORGX Free Health Check Results (${params.result.preliminaryScore}/100)`,
      bodyPreview: `Preliminary score: ${params.result.preliminaryScore}/100 (${params.result.maturityBand}). Priority action: ${params.result.priorityRecommendation.title}.`,
      requiresMarketingConsent: false, // Transactional delivery requested by user
      status: "sent",
      scheduledFor: new Date(now).toISOString(),
      sentAt: new Date(now).toISOString(),
    },
    {
      stepDay: 1,
      templateKey: "hc_three_friction_signals",
      subject: `The 3 organizational friction signals surfaced in ${params.companyName}`,
      bodyPreview: `Signal 1: ${f1}. Signal 2: ${f2}. Signal 3: ${f3}.`,
      requiresMarketingConsent: true,
      status: params.marketingConsent ? "queued" : "skipped_no_consent",
      scheduledFor: new Date(now + dayMs).toISOString(),
      sentAt: null,
    },
    {
      stepDay: 3,
      templateKey: "hc_why_orgs_grow_complex",
      subject: `Why organizations accumulate coordination tax as they scale`,
      bodyPreview:
        "How informal founder alignment breaks between 25 and 150 employees—and why adding management layers compounds latency.",
      requiresMarketingConsent: true,
      status: params.marketingConsent ? "queued" : "skipped_no_consent",
      scheduledFor: new Date(now + 3 * dayMs).toISOString(),
      sentAt: null,
    },
    {
      stepDay: 5,
      templateKey: "hc_adaptive_operating_models",
      subject: `How adaptive human-agent organizations make decisions differently`,
      bodyPreview:
        "Separating two-way-door reversible decisions from executive gates before deploying workflow agents.",
      requiresMarketingConsent: true,
      status: params.marketingConsent ? "queued" : "skipped_no_consent",
      scheduledFor: new Date(now + 5 * dayMs).toISOString(),
      sentAt: null,
    },
    {
      stepDay: 7,
      templateKey: "hc_deep_diagnostic_offer",
      subject: `Next step for ${params.companyName}: Full ORGX Deep Diagnostic ($499)`,
      bodyPreview: `${params.result.conversionOffer.whatWasIdentified} Unlock 36–42 indicators, executive PDF, PowerPoint deck, and 30/60/90-day roadmap.`,
      requiresMarketingConsent: true,
      status: params.marketingConsent ? "queued" : "skipped_no_consent",
      scheduledFor: new Date(now + 7 * dayMs).toISOString(),
      sentAt: null,
    },
  ];
}

export function trackLifecycleEvent(
  eventName: string,
  stage: FunnelStage,
  metadata: Record<string, unknown> = {}
): void {
  const db = getSqliteDb();
  db.prepare(
    `insert into product_events (id, organization_id, user_id, event_name, properties, created_at)
     values (?, null, null, ?, ?, ?)`
  ).run(
    randomUUID(),
    eventName,
    JSON.stringify({ stage, ...metadata }),
    new Date().toISOString()
  );
}

export async function saveHealthCheckAndLead(input: {
  email: string;
  fullName?: string | null;
  companyName: string;
  companySize: string;
  industry: string;
  leadSource?: string;
  marketingConsent: boolean;
  answers: Record<string, number>;
  result: HealthCheckResult;
}): Promise<{
  lead: LeadRecord;
  healthCheckId: string;
  emailSequence: EmailSequenceStep[];
}> {
  const db = getSqliteDb();
  const now = new Date().toISOString();
  const normalizedEmail = input.email.trim().toLowerCase();
  const qualification = qualifyLead(
    input.companySize,
    input.result.preliminaryScore
  );

  const existing = db
    .prepare(`select id from leads where email = ?`)
    .get(normalizedEmail) as { id: string } | undefined;

  const leadId = existing?.id ?? randomUUID();
  const consentTimestamp = input.marketingConsent ? now : null;

  if (existing) {
    db.prepare(
      `update leads set
        full_name = coalesce(?, full_name),
        company_name = ?,
        company_size = ?,
        industry = ?,
        funnel_stage = 'DIAGNOSE',
        qualification_tier = ?,
        marketing_consent = ?,
        consent_timestamp = coalesce(?, consent_timestamp),
        unsubscribed = 0,
        preliminary_score = ?,
        health_check_summary = ?,
        updated_at = ?
       where id = ?`
    ).run(
      input.fullName ?? null,
      input.companyName,
      input.companySize,
      input.industry,
      qualification,
      input.marketingConsent ? 1 : 0,
      consentTimestamp,
      input.result.preliminaryScore,
      JSON.stringify(input.result),
      now,
      leadId
    );
  } else {
    db.prepare(
      `insert into leads (
        id, email, full_name, company_name, company_size, industry,
        lead_source, funnel_stage, qualification_tier, product_interest,
        marketing_consent, consent_timestamp, unsubscribed, preliminary_score,
        health_check_summary, conversion_history, created_at, updated_at
      ) values (?, ?, ?, ?, ?, ?, ?, 'DIAGNOSE', ?, 'deep_diagnostic', ?, ?, 0, ?, ?, '[]', ?, ?)`
    ).run(
      leadId,
      normalizedEmail,
      input.fullName ?? null,
      input.companyName,
      input.companySize,
      input.industry,
      input.leadSource ?? "free_health_check",
      qualification,
      input.marketingConsent ? 1 : 0,
      consentTimestamp,
      input.result.preliminaryScore,
      JSON.stringify(input.result),
      now,
      now
    );
  }

  const healthCheckId = randomUUID();
  db.prepare(
    `insert into health_checks (id, lead_id, answers_json, result_json, created_at)
     values (?, ?, ?, ?, ?)`
  ).run(
    healthCheckId,
    leadId,
    JSON.stringify(input.answers),
    JSON.stringify(input.result),
    now
  );

  // Schedule 5-step permission-aware sequence (replace older queued steps for same lead)
  db.prepare(`delete from email_sequences where lead_id = ? and status = 'queued'`).run(
    leadId
  );

  const steps = buildDripSteps({
    companyName: input.companyName,
    result: input.result,
    marketingConsent: input.marketingConsent,
    leadId,
  });

  const persistedSteps: EmailSequenceStep[] = [];
  for (const s of steps) {
    const seqId = randomUUID();
    db.prepare(
      `insert into email_sequences (
        id, lead_id, step_day, template_key, subject, body_preview,
        requires_marketing_consent, status, scheduled_for, sent_at, created_at
      ) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      seqId,
      leadId,
      s.stepDay,
      s.templateKey,
      s.subject,
      s.bodyPreview,
      s.requiresMarketingConsent ? 1 : 0,
      s.status,
      s.scheduledFor,
      s.sentAt,
      now
    );
    persistedSteps.push({ id: seqId, leadId, ...s });
  }

  await sendTransactionalEmail({
    to: normalizedEmail,
    template: "assessment_completed",
    subject: steps[0].subject,
    text: `${steps[0].bodyPreview}\n\nPriority Recommendation: ${input.result.priorityRecommendation.title} — ${input.result.priorityRecommendation.firstStep}\n\nManage preferences or unsubscribe: /unsubscribe?lead=${leadId}`,
  });

  trackLifecycleEvent("health_check_completed", "DIAGNOSE", {
    leadId,
    healthCheckId,
    marketingConsent: input.marketingConsent,
    preliminaryScore: input.result.preliminaryScore,
  });

  const row = db
    .prepare(`select * from leads where id = ?`)
    .get(leadId) as Record<string, unknown>;

  return {
    lead: mapLeadRow(row),
    healthCheckId,
    emailSequence: persistedSteps,
  };
}

function mapLeadRow(r: Record<string, unknown>): LeadRecord {
  return {
    id: String(r.id),
    email: String(r.email),
    fullName: r.full_name ? String(r.full_name) : null,
    companyName: String(r.company_name),
    companySize: String(r.company_size),
    industry: String(r.industry),
    leadSource: String(r.lead_source),
    funnelStage: String(r.funnel_stage) as FunnelStage,
    qualificationTier: String(r.qualification_tier),
    productInterest: String(r.product_interest),
    marketingConsent: Number(r.marketing_consent) === 1,
    consentTimestamp: r.consent_timestamp ? String(r.consent_timestamp) : null,
    unsubscribed: Number(r.unsubscribed) === 1,
    preliminaryScore:
      r.preliminary_score !== null ? Number(r.preliminary_score) : null,
    createdAt: String(r.created_at),
  };
}

export function getHealthCheckById(id: string): {
  id: string;
  lead: LeadRecord | null;
  result: HealthCheckResult;
  createdAt: string;
} | null {
  const db = getSqliteDb();
  const row = db
    .prepare(`select * from health_checks where id = ?`)
    .get(id) as
    | { id: string; lead_id: string | null; result_json: string; created_at: string }
    | undefined;
  if (!row) return null;

  const leadRow = row.lead_id
    ? (db.prepare(`select * from leads where id = ?`).get(row.lead_id) as
        | Record<string, unknown>
        | undefined)
    : undefined;

  return {
    id: row.id,
    lead: leadRow ? mapLeadRow(leadRow) : null,
    result: JSON.parse(row.result_json) as HealthCheckResult,
    createdAt: row.created_at,
  };
}

export function updateLeadEmailPreferences(
  leadId: string,
  params: { unsubscribe?: boolean; marketingConsent?: boolean }
): LeadRecord | null {
  const db = getSqliteDb();
  const existing = db
    .prepare(`select * from leads where id = ?`)
    .get(leadId) as Record<string, unknown> | undefined;
  if (!existing) return null;

  const now = new Date().toISOString();
  const nextUnsubscribed = params.unsubscribe ? 1 : 0;
  const nextConsent =
    typeof params.marketingConsent === "boolean"
      ? params.marketingConsent
        ? 1
        : 0
      : nextUnsubscribed === 1
      ? 0
      : Number(existing.marketing_consent);

  db.prepare(
    `update leads set
       unsubscribed = ?,
       marketing_consent = ?,
       consent_timestamp = case when ? = 1 then ? else consent_timestamp end,
       updated_at = ?
     where id = ?`
  ).run(nextUnsubscribed, nextConsent, nextConsent, now, now, leadId);

  if (nextUnsubscribed === 1 || nextConsent === 0) {
    db.prepare(
      `update email_sequences
       set status = ?
       where lead_id = ? and requires_marketing_consent = 1 and status = 'queued'`
    ).run(nextUnsubscribed === 1 ? "unsubscribed" : "skipped_no_consent", leadId);
  }

  const updated = db
    .prepare(`select * from leads where id = ?`)
    .get(leadId) as Record<string, unknown>;
  return mapLeadRow(updated);
}

export function listRecentLeads(limit = 50): LeadRecord[] {
  const db = getSqliteDb();
  const rows = db
    .prepare(`select * from leads order by created_at desc limit ?`)
    .all(limit) as Record<string, unknown>[];
  return rows.map(mapLeadRow);
}

export function computeBusinessAnalytics(): BusinessAnalyticsSummary {
  const db = getSqliteDb();
  const leadCount = (
    db.prepare(`select count(*) as c from leads`).get() as { c: number }
  ).c;
  const consentCount = (
    db
      .prepare(
        `select count(*) as c from leads where marketing_consent = 1 and unsubscribed = 0`
      )
      .get() as { c: number }
  ).c;
  const hcCompletions = (
    db.prepare(`select count(*) as c from health_checks`).get() as { c: number }
  ).c;
  const hcStarts = (
    db
      .prepare(
        `select count(*) as c from product_events where event_name = 'health_check_started'`
      )
      .get() as { c: number }
  ).c;
  const visitorEvents = (
    db
      .prepare(
        `select count(*) as c from product_events where event_name = 'landing_visit'`
      )
      .get() as { c: number }
  ).c;

  const paidOrgs = (
    db
      .prepare(
        `select count(distinct organization_id) as c from payments where status = 'succeeded'`
      )
      .get() as { c: number }
  ).c;
  const totalRevenueCents = (
    db
      .prepare(
        `select coalesce(sum(amount_cents), 0) as total from payments where status = 'succeeded'`
      )
      .get() as { total: number }
  ).total;
  const activeSubs = db
    .prepare(
      `select plan_tier, count(*) as c from subscriptions where status = 'active' group by plan_tier`
    )
    .all() as Array<{ plan_tier: string; c: number }>;
  const churnedSubs = (
    db
      .prepare(`select count(*) as c from subscriptions where status = 'canceled'`)
      .get() as { c: number }
  ).c;

  const mrrUsd = activeSubs.reduce((sum, row) => {
    const plan = PLAN_CATALOG[row.plan_tier as keyof typeof PLAN_CATALOG];
    if (!plan || plan.billingMode !== "subscription") return sum;
    return sum + plan.priceUsd * row.c;
  }, 0);
  const arrUsd = mrrUsd * 12;

  const totalRevenueUsd = Math.round(totalRevenueCents / 100);
  const aiCostUsd = (
    db
      .prepare(`select coalesce(sum(cost_usd), 0) as total from agent_runs`)
      .get() as { total: number }
  ).total;
  const completedAssessments = (
    db
      .prepare(`select count(*) as c from assessments where status = 'completed'`)
      .get() as { c: number }
  ).c;
  const totalAssessments = (
    db.prepare(`select count(*) as c from assessments`).get() as { c: number }
  ).c;

  const funnelStages: FunnelStage[] = [
    "ATTRACT",
    "CAPTURE",
    "DIAGNOSE",
    "CONVERT",
    "DELIVER",
    "RETAIN",
    "TRANSFORM",
    "EXPAND",
  ];
  const funnelBreakdown = Object.fromEntries(
    funnelStages.map((s) => [s, 0])
  ) as Record<FunnelStage, number>;

  const leadStages = db
    .prepare(`select funnel_stage, count(*) as c from leads group by funnel_stage`)
    .all() as Array<{ funnel_stage: FunnelStage; c: number }>;
  for (const row of leadStages) {
    if (row.funnel_stage in funnelBreakdown) {
      funnelBreakdown[row.funnel_stage] += row.c;
    }
  }
  funnelBreakdown.DELIVER += completedAssessments;
  funnelBreakdown.CONVERT += paidOrgs;
  funnelBreakdown.RETAIN += activeSubs.reduce((s, r) => s + r.c, 0);

  const effectiveStarts = Math.max(hcStarts, hcCompletions);
  const emailCaptureRatePct =
    effectiveStarts > 0 ? Math.round((leadCount / effectiveStarts) * 100) : 0;
  const marketingConsentRatePct =
    leadCount > 0 ? Math.round((consentCount / leadCount) * 100) : 0;
  const freeToPaidConversionPct =
    leadCount > 0 ? Math.round((paidOrgs / leadCount) * 100) : 0;
  const revenuePerCustomerUsd =
    paidOrgs > 0 ? Math.round(totalRevenueUsd / paidOrgs) : 0;
  const aiCostPerDiagnosticUsd =
    completedAssessments > 0
      ? Number((aiCostUsd / completedAssessments).toFixed(4))
      : 0;
  const grossMarginPct =
    totalRevenueUsd > 0
      ? Math.round(((totalRevenueUsd - aiCostUsd) / totalRevenueUsd) * 100)
      : 100;
  const reportGenerationSuccessPct =
    totalAssessments > 0
      ? Math.round((completedAssessments / totalAssessments) * 100)
      : 100;

  return {
    websiteVisitorEvents: visitorEvents,
    freeAssessmentStarts: effectiveStarts,
    freeAssessmentCompletions: hcCompletions,
    emailCaptureCount: leadCount,
    emailCaptureRatePct,
    marketingConsentRatePct,
    paidCustomersCount: paidOrgs,
    freeToPaidConversionPct,
    totalRevenueUsd,
    revenuePerCustomerUsd,
    mrrUsd,
    arrUsd,
    churnedSubscriptions: churnedSubs,
    estimatedLtvUsd: revenuePerCustomerUsd + mrrUsd * 6,
    estimatedCacUsd: 0,
    aiCostPerDiagnosticUsd,
    grossMarginPct,
    reportGenerationSuccessPct,
    funnelBreakdown,
  };
}
