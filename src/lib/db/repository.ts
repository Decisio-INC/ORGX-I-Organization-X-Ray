import { randomUUID } from "node:crypto";
import { hashPassword, verifyPassword } from "../auth/password";
import { runOrgxIntelligencePipeline } from "../agents/orchestrator";
import { LLMInvoker } from "../agents/llm-provider";
import { PlanTier, getEntitlements } from "../billing/plans";
import { sendTransactionalEmail } from "../email/mailer";
import {
  AgentRunRecord,
  AssessmentAnswerInput,
  AssessmentRecord,
  CanonicalDiagnosticObject,
  CompanyProfileInput,
  CompanyProfileRecord,
  METHODOLOGY_VERSION,
  OrganizationRecord,
  UserRecord,
} from "../domain/types";
import { getSqliteDb } from "./sqlite-store";

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

function slugify(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  const suffix = randomUUID().slice(0, 6);
  return `${base || "org"}-${suffix}`;
}

export function recordAuditLog(params: {
  organizationId?: string | null;
  actorUserId?: string | null;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  metadata?: Record<string, unknown>;
}): void {
  const db = getSqliteDb();
  db.prepare(
    `insert into audit_logs (id, organization_id, actor_user_id, action, resource_type, resource_id, metadata, created_at)
     values (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    randomUUID(),
    params.organizationId ?? null,
    params.actorUserId ?? null,
    params.action,
    params.resourceType,
    params.resourceId ?? null,
    JSON.stringify(params.metadata ?? {}),
    new Date().toISOString()
  );
}

export function recordProductEvent(params: {
  organizationId?: string | null;
  userId?: string | null;
  eventName: string;
  properties?: Record<string, unknown>;
}): void {
  const db = getSqliteDb();
  db.prepare(
    `insert into product_events (id, organization_id, user_id, event_name, properties, created_at)
     values (?, ?, ?, ?, ?, ?)`
  ).run(
    randomUUID(),
    params.organizationId ?? null,
    params.userId ?? null,
    params.eventName,
    JSON.stringify(params.properties ?? {}),
    new Date().toISOString()
  );
}

export function registerUser(params: {
  email: string;
  fullName: string;
  roleTitle?: string;
  password: string;
}): UserRecord {
  const db = getSqliteDb();
  const normalizedEmail = params.email.trim().toLowerCase();
  const existing = db
    .prepare("select id from users where email = ?")
    .get(normalizedEmail) as { id: string } | undefined;

  if (existing) {
    throw new Error("EMAIL_EXISTS");
  }

  const user: UserRecord = {
    id: randomUUID(),
    email: normalizedEmail,
    fullName: params.fullName.trim(),
    roleTitle: params.roleTitle?.trim() || null,
    createdAt: new Date().toISOString(),
  };

  db.prepare(
    `insert into users (id, email, full_name, role_title, password_hash, created_at)
     values (?, ?, ?, ?, ?, ?)`
  ).run(
    user.id,
    user.email,
    user.fullName,
    user.roleTitle,
    hashPassword(params.password),
    user.createdAt
  );

  recordAuditLog({
    actorUserId: user.id,
    action: "user.registered",
    resourceType: "user",
    resourceId: user.id,
  });

  return user;
}

export function authenticateUser(params: {
  email: string;
  password: string;
}): UserRecord | null {
  const db = getSqliteDb();
  const row = db
    .prepare(
      `select id, email, full_name, role_title, password_hash, created_at
       from users where email = ?`
    )
    .get(params.email.trim().toLowerCase()) as
    | {
        id: string;
        email: string;
        full_name: string;
        role_title: string | null;
        password_hash: string;
        created_at: string;
      }
    | undefined;

  if (!row || !verifyPassword(params.password, row.password_hash)) {
    return null;
  }

  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    roleTitle: row.role_title,
    createdAt: row.created_at,
  };
}

export function getUserById(userId: string): UserRecord | null {
  const db = getSqliteDb();
  const row = db
    .prepare(
      `select id, email, full_name, role_title, created_at from users where id = ?`
    )
    .get(userId) as
    | {
        id: string;
        email: string;
        full_name: string;
        role_title: string | null;
        created_at: string;
      }
    | undefined;

  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    roleTitle: row.role_title,
    createdAt: row.created_at,
  };
}

export function createOrganizationWithProfile(
  userId: string,
  input: CompanyProfileInput
): { organization: OrganizationRecord; profile: CompanyProfileRecord } {
  const db = getSqliteDb();
  const now = new Date().toISOString();
  const orgId = randomUUID();
  const profileId = randomUUID();

  const org: OrganizationRecord = {
    id: orgId,
    name: input.organizationName.trim(),
    slug: slugify(input.organizationName),
    createdBy: userId,
    createdAt: now,
  };

  db.prepare(
    `insert into organizations (id, name, slug, created_by, created_at)
     values (?, ?, ?, ?, ?)`
  ).run(org.id, org.name, org.slug, org.createdBy, org.createdAt);

  db.prepare(
    `insert into organization_members (id, organization_id, user_id, role, created_at)
     values (?, ?, ?, 'owner', ?)`
  ).run(randomUUID(), org.id, userId, now);

  db.prepare(
    `insert into subscriptions (id, organization_id, plan_tier, status, created_at, updated_at)
     values (?, ?, 'free', 'active', ?, ?)`
  ).run(randomUUID(), org.id, now, now);

  const profile: CompanyProfileRecord = {
    id: profileId,
    organizationId: org.id,
    industry: input.industry.trim(),
    headcountBand: input.headcountBand,
    growthStage: input.growthStage,
    operatingModelType: input.operatingModelType,
    primaryGeography: input.primaryGeography.trim(),
    foundedYear: input.foundedYear ?? null,
    primaryChallenge: input.primaryChallenge.trim(),
    updatedAt: now,
  };

  db.prepare(
    `insert into company_profiles
      (id, organization_id, industry, headcount_band, growth_stage, operating_model_type, primary_geography, founded_year, primary_challenge, updated_at)
     values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    profile.id,
    profile.organizationId,
    profile.industry,
    profile.headcountBand,
    profile.growthStage,
    profile.operatingModelType,
    profile.primaryGeography,
    profile.foundedYear,
    profile.primaryChallenge,
    profile.updatedAt
  );

  recordAuditLog({
    organizationId: org.id,
    actorUserId: userId,
    action: "organization.created",
    resourceType: "organization",
    resourceId: org.id,
    metadata: { headcountBand: profile.headcountBand, stage: profile.growthStage },
  });

  return { organization: org, profile };
}

export function listOrganizationsForUser(userId: string): Array<{
  organization: OrganizationRecord;
  profile: CompanyProfileRecord | null;
  planTier: string;
}> {
  const db = getSqliteDb();
  const rows = db
    .prepare(
      `select o.id, o.name, o.slug, o.created_by, o.created_at,
              p.id as profile_id, p.industry, p.headcount_band, p.growth_stage,
              p.operating_model_type, p.primary_geography, p.founded_year,
              p.primary_challenge, p.updated_at as profile_updated_at,
              coalesce(s.plan_tier, 'free') as plan_tier
       from organizations o
       inner join organization_members m on m.organization_id = o.id
       left join company_profiles p on p.organization_id = o.id
       left join subscriptions s on s.organization_id = o.id
       where m.user_id = ?
       order by o.created_at desc`
    )
    .all(userId) as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    organization: {
      id: String(r.id),
      name: String(r.name),
      slug: String(r.slug),
      createdBy: String(r.created_by),
      createdAt: String(r.created_at),
    },
    profile: r.profile_id
      ? {
          id: String(r.profile_id),
          organizationId: String(r.id),
          industry: String(r.industry),
          headcountBand: r.headcount_band as CompanyProfileRecord["headcountBand"],
          growthStage: r.growth_stage as CompanyProfileRecord["growthStage"],
          operatingModelType:
            r.operating_model_type as CompanyProfileRecord["operatingModelType"],
          primaryGeography: String(r.primary_geography),
          foundedYear: r.founded_year != null ? Number(r.founded_year) : null,
          primaryChallenge: String(r.primary_challenge),
          updatedAt: String(r.profile_updated_at),
        }
      : null,
    planTier: String(r.plan_tier),
  }));
}

export function requireOrgMembership(
  userId: string,
  organizationId: string
): { organization: OrganizationRecord; profile: CompanyProfileRecord } {
  const db = getSqliteDb();
  const row = db
    .prepare(
      `select o.id, o.name, o.slug, o.created_by, o.created_at,
              p.id as profile_id, p.industry, p.headcount_band, p.growth_stage,
              p.operating_model_type, p.primary_geography, p.founded_year,
              p.primary_challenge, p.updated_at as profile_updated_at
       from organizations o
       inner join organization_members m on m.organization_id = o.id
       inner join company_profiles p on p.organization_id = o.id
       where o.id = ? and m.user_id = ?`
    )
    .get(organizationId, userId) as Record<string, unknown> | undefined;

  if (!row) {
    throw new Error("FORBIDDEN_OR_NOT_FOUND");
  }

  return {
    organization: {
      id: String(row.id),
      name: String(row.name),
      slug: String(row.slug),
      createdBy: String(row.created_by),
      createdAt: String(row.created_at),
    },
    profile: {
      id: String(row.profile_id),
      organizationId: String(row.id),
      industry: String(row.industry),
      headcountBand: row.headcount_band as CompanyProfileRecord["headcountBand"],
      growthStage: row.growth_stage as CompanyProfileRecord["growthStage"],
      operatingModelType:
        row.operating_model_type as CompanyProfileRecord["operatingModelType"],
      primaryGeography: String(row.primary_geography),
      foundedYear: row.founded_year != null ? Number(row.founded_year) : null,
      primaryChallenge: String(row.primary_challenge),
      updatedAt: String(row.profile_updated_at),
    },
  };
}

export function createAssessment(
  userId: string,
  organizationId: string,
  title?: string
): AssessmentRecord {
  const { organization } = requireOrgMembership(userId, organizationId);
  const db = getSqliteDb();
  const now = new Date().toISOString();
  const id = randomUUID();
  const resolvedTitle =
    title?.trim() || `${organization.name} — Organization X-Ray`;

  db.prepare(
    `insert into assessments
      (id, organization_id, created_by, title, status, methodology_version, model_version, prompt_version, contradiction_count, created_at, updated_at)
     values (?, ?, ?, ?, 'draft', ?, 'deterministic-only', 'none', 0, ?, ?)`
  ).run(id, organizationId, userId, resolvedTitle, METHODOLOGY_VERSION, now, now);

  recordProductEvent({
    organizationId,
    userId,
    eventName: "assessment_started",
    properties: { assessmentId: id },
  });

  return getAssessmentForUser(userId, id)!;
}

function mapAssessmentRow(r: Record<string, unknown>): AssessmentRecord {
  return {
    id: String(r.id),
    organizationId: String(r.organization_id),
    createdBy: String(r.created_by),
    title: String(r.title),
    status: r.status as AssessmentRecord["status"],
    methodologyVersion: String(r.methodology_version),
    modelVersion: String(r.model_version),
    promptVersion: String(r.prompt_version),
    overallScore: r.overall_score != null ? Number(r.overall_score) : null,
    maturityBand: (r.maturity_band as AssessmentRecord["maturityBand"]) ?? null,
    evidenceCoverage:
      r.evidence_coverage != null ? Number(r.evidence_coverage) : null,
    confidenceScore:
      r.confidence_score != null ? Number(r.confidence_score) : null,
    contradictionCount: Number(r.contradiction_count ?? 0),
    canonicalDiagnostic: r.canonical_diagnostic
      ? (JSON.parse(String(r.canonical_diagnostic)) as CanonicalDiagnosticObject)
      : null,
    submittedAt: r.submitted_at ? String(r.submitted_at) : null,
    completedAt: r.completed_at ? String(r.completed_at) : null,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

export function getAssessmentForUser(
  userId: string,
  assessmentId: string
): AssessmentRecord | null {
  const db = getSqliteDb();
  const row = db
    .prepare(
      `select a.*
       from assessments a
       inner join organization_members m on m.organization_id = a.organization_id
       where a.id = ? and m.user_id = ?`
    )
    .get(assessmentId, userId) as Record<string, unknown> | undefined;

  return row ? mapAssessmentRow(row) : null;
}

export function listAssessmentsForUser(userId: string): AssessmentRecord[] {
  const db = getSqliteDb();
  const rows = db
    .prepare(
      `select a.*
       from assessments a
       inner join organization_members m on m.organization_id = a.organization_id
       where m.user_id = ?
       order by a.created_at desc`
    )
    .all(userId) as Array<Record<string, unknown>>;

  return rows.map(mapAssessmentRow);
}

export function getAssessmentAnswersForUser(
  userId: string,
  assessmentId: string
): AssessmentAnswerInput[] {
  const assessment = getAssessmentForUser(userId, assessmentId);
  if (!assessment) throw new Error("FORBIDDEN_OR_NOT_FOUND");

  const db = getSqliteDb();
  const rows = db
    .prepare(
      `select question_id, dimension_key, numeric_value, selected_option, text_evidence, confidence_self_rating
       from assessment_answers
       where assessment_id = ?`
    )
    .all(assessmentId) as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    questionId: String(r.question_id),
    dimensionKey: r.dimension_key as AssessmentAnswerInput["dimensionKey"],
    numericValue: r.numeric_value != null ? Number(r.numeric_value) : null,
    selectedOption: r.selected_option ? String(r.selected_option) : null,
    textEvidence: r.text_evidence ? String(r.text_evidence) : null,
    confidenceSelfRating:
      (r.confidence_self_rating as "high" | "medium" | "low") ?? "medium",
  }));
}

export function saveAssessmentAnswers(
  userId: string,
  assessmentId: string,
  answers: AssessmentAnswerInput[]
): { savedCount: number; updatedAt: string } {
  const assessment = getAssessmentForUser(userId, assessmentId);
  if (!assessment) throw new Error("FORBIDDEN_OR_NOT_FOUND");

  const db = getSqliteDb();
  const now = new Date().toISOString();

  const upsert = db.prepare(
    `insert into assessment_answers
      (id, assessment_id, organization_id, question_id, dimension_key, numeric_value, selected_option, text_evidence, confidence_self_rating, answered_by, updated_at)
     values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     on conflict(assessment_id, question_id) do update set
       numeric_value = excluded.numeric_value,
       selected_option = excluded.selected_option,
       text_evidence = excluded.text_evidence,
       confidence_self_rating = excluded.confidence_self_rating,
       answered_by = excluded.answered_by,
       updated_at = excluded.updated_at`
  );

  for (const ans of answers) {
    upsert.run(
      randomUUID(),
      assessmentId,
      assessment.organizationId,
      ans.questionId,
      ans.dimensionKey,
      ans.numericValue ?? null,
      ans.selectedOption ?? null,
      ans.textEvidence ?? null,
      ans.confidenceSelfRating ?? "medium",
      userId,
      now
    );
  }

  db.prepare(`update assessments set updated_at = ? where id = ?`).run(
    now,
    assessmentId
  );

  return { savedCount: answers.length, updatedAt: now };
}

export async function submitAndScoreAssessment(
  userId: string,
  assessmentId: string,
  options?: { invoker?: LLMInvoker | null }
): Promise<AssessmentRecord> {
  const assessment = getAssessmentForUser(userId, assessmentId);
  if (!assessment) throw new Error("FORBIDDEN_OR_NOT_FOUND");

  const { organization, profile } = requireOrgMembership(
    userId,
    assessment.organizationId
  );
  const answers = getAssessmentAnswersForUser(userId, assessmentId);

  const { diagnostic, telemetry } = await runOrgxIntelligencePipeline({
    assessmentId,
    organizationId: organization.id,
    organizationName: organization.name,
    profile,
    answers,
    invoker: options?.invoker,
  });

  const db = getSqliteDb();
  const now = new Date().toISOString();

  db.prepare(
    `update assessments set
      status = 'completed',
      model_version = ?,
      prompt_version = ?,
      overall_score = ?,
      maturity_band = ?,
      evidence_coverage = ?,
      confidence_score = ?,
      contradiction_count = ?,
      canonical_diagnostic = ?,
      submitted_at = ?,
      completed_at = ?,
      updated_at = ?
     where id = ?`
  ).run(
    diagnostic.modelVersion,
    diagnostic.promptVersion,
    diagnostic.overallScore,
    diagnostic.maturityBand,
    diagnostic.evidenceCoverage,
    diagnostic.confidenceScore,
    diagnostic.contradictionCount,
    JSON.stringify(diagnostic),
    now,
    now,
    now,
    assessmentId
  );

  // Persist normalized findings, recommendations, opportunities, roadmaps, and agent telemetry
  db.prepare(`delete from findings where assessment_id = ?`).run(assessmentId);
  db.prepare(`delete from recommendations where assessment_id = ?`).run(assessmentId);
  db.prepare(`delete from automation_opportunities where assessment_id = ?`).run(assessmentId);
  db.prepare(`delete from transformation_roadmaps where assessment_id = ?`).run(assessmentId);

  const insertFinding = db.prepare(
    `insert into findings (id, assessment_id, organization_id, dimension_key, epistemic_status, severity, title, summary, evidence_ids, confidence, created_at)
     values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const f of diagnostic.findings) {
    insertFinding.run(
      randomUUID(),
      assessmentId,
      organization.id,
      f.dimensionKey,
      f.epistemicStatus,
      f.severity,
      f.title,
      f.summary,
      JSON.stringify(f.evidenceIds),
      f.confidence,
      now
    );
  }

  const insertRec = db.prepare(
    `insert into recommendations (id, assessment_id, organization_id, dimension_key, priority, complexity, title, what_is_happening, why_it_matters, expected_benefit, suggested_next_action, risks_and_dependencies, evidence_ids, created_at)
     values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const r of diagnostic.recommendations) {
    insertRec.run(
      randomUUID(),
      assessmentId,
      organization.id,
      r.dimensionKey,
      r.priority,
      r.complexity,
      r.title,
      r.whatIsHappening,
      r.whyItMatters,
      r.expectedBenefit,
      r.suggestedNextAction,
      r.risksAndDependencies,
      JSON.stringify(r.evidenceIds),
      now
    );
  }

  const insertOpp = db.prepare(
    `insert into automation_opportunities (id, assessment_id, organization_id, workflow_name, agent_pattern, suitability_score, implementation_complexity, estimated_hours_saved_weekly, assumptions, governance_risks, evidence_ids, created_at)
     values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const o of diagnostic.automationOpportunities ?? []) {
    insertOpp.run(
      randomUUID(),
      assessmentId,
      organization.id,
      o.workflowName,
      o.agentPattern,
      o.suitabilityScore,
      o.implementationComplexity,
      o.estimatedHoursSavedWeekly,
      o.assumptions,
      o.governanceRisks,
      JSON.stringify(o.evidenceIds),
      now
    );
  }

  const insertRoadmap = db.prepare(
    `insert into transformation_roadmaps (id, assessment_id, organization_id, horizon, objective, initiatives, success_metrics, created_at)
     values (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const phase of diagnostic.transformationRoadmap ?? []) {
    insertRoadmap.run(
      randomUUID(),
      assessmentId,
      organization.id,
      phase.horizon,
      phase.objective,
      JSON.stringify(phase.initiatives),
      JSON.stringify(phase.successMetrics),
      now
    );
  }

  const insertRun = db.prepare(
    `insert into agent_runs (id, assessment_id, organization_id, agent_name, model_name, prompt_version, status, input_tokens, output_tokens, cost_usd, latency_ms, error_message, created_at)
     values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const insertMsg = db.prepare(
    `insert into agent_messages (id, agent_run_id, organization_id, role, payload, created_at)
     values (?, ?, ?, ?, ?, ?)`
  );
  for (const t of telemetry) {
    const runId = randomUUID();
    insertRun.run(
      runId,
      assessmentId,
      organization.id,
      t.agentName,
      t.modelName,
      t.promptVersion,
      t.status,
      t.inputTokens,
      t.outputTokens,
      t.costUsd,
      t.latencyMs,
      t.errorMessage,
      now
    );
    insertMsg.run(
      randomUUID(),
      runId,
      organization.id,
      t.agentName === "QualityAssuranceAgent" ? "qa_gate" : "agent",
      JSON.stringify(t.rawPayload),
      now
    );
  }

  recordAuditLog({
    organizationId: organization.id,
    actorUserId: userId,
    action: "assessment.scored",
    resourceType: "assessment",
    resourceId: assessmentId,
    metadata: {
      overallScore: diagnostic.overallScore,
      maturityBand: diagnostic.maturityBand,
      modelVersion: diagnostic.modelVersion,
      agentRunsCount: telemetry.length,
      checksum: diagnostic.checksum,
    },
  });

  recordProductEvent({
    organizationId: organization.id,
    userId,
    eventName: "assessment_completed",
    properties: {
      assessmentId,
      overallScore: diagnostic.overallScore,
      contradictionCount: diagnostic.contradictionCount,
      agentRunsCount: telemetry.length,
    },
  });

  const owner = getUserById(userId);
  if (owner) {
    await sendTransactionalEmail({
      to: owner.email,
      organizationId: organization.id,
      template: "assessment_completed",
      subject: `ORGX Diagnostic Ready: ${organization.name} (${diagnostic.overallScore}/100)`,
      text: `Your Organization X-Ray for ${organization.name} is complete.\nOverall Score: ${diagnostic.overallScore}/100 (${diagnostic.maturityBand}).\nCoverage: ${diagnostic.evidenceCoverage}% | Confidence: ${diagnostic.confidenceScore}%.`,
    });
  }

  return getAssessmentForUser(userId, assessmentId)!;
}

export function getOrganizationPlanTier(organizationId: string): PlanTier {
  const db = getSqliteDb();
  const row = db
    .prepare(`select plan_tier from subscriptions where organization_id = ?`)
    .get(organizationId) as { plan_tier: string } | undefined;
  return getEntitlements(row?.plan_tier ?? "free").tier;
}

export async function activatePlanForOrganization(params: {
  organizationId: string;
  planTier: PlanTier;
  amountCents: number;
  status: "succeeded" | "pending" | "failed";
  stripeCheckoutSessionId?: string | null;
  stripeCustomerId?: string | null;
  stripeSubscriptionId?: string | null;
  actorUserId?: string | null;
}): Promise<{ id: string; planTier: PlanTier }> {
  const db = getSqliteDb();
  const now = new Date().toISOString();

  if (params.stripeCheckoutSessionId) {
    const existing = db
      .prepare(`select id from payments where stripe_checkout_session_id = ?`)
      .get(params.stripeCheckoutSessionId) as { id: string } | undefined;
    if (existing) {
      return { id: existing.id, planTier: getOrganizationPlanTier(params.organizationId) };
    }
  }

  const paymentId = randomUUID();
  db.prepare(
    `insert into payments (id, organization_id, plan_tier, amount_cents, currency, status, stripe_checkout_session_id, created_at)
     values (?, ?, ?, ?, 'usd', ?, ?, ?)`
  ).run(
    paymentId,
    params.organizationId,
    params.planTier,
    params.amountCents,
    params.status,
    params.stripeCheckoutSessionId ?? null,
    now
  );

  if (params.status === "succeeded") {
    db.prepare(
      `insert into subscriptions (id, organization_id, plan_tier, status, stripe_customer_id, stripe_subscription_id, created_at, updated_at)
       values (?, ?, ?, 'active', ?, ?, ?, ?)
       on conflict(organization_id) do update set
         plan_tier = excluded.plan_tier,
         status = 'active',
         stripe_customer_id = coalesce(excluded.stripe_customer_id, subscriptions.stripe_customer_id),
         stripe_subscription_id = coalesce(excluded.stripe_subscription_id, subscriptions.stripe_subscription_id),
         updated_at = excluded.updated_at`
    ).run(
      randomUUID(),
      params.organizationId,
      params.planTier,
      params.stripeCustomerId ?? null,
      params.stripeSubscriptionId ?? null,
      now,
      now
    );

    recordAuditLog({
      organizationId: params.organizationId,
      actorUserId: params.actorUserId ?? null,
      action: "billing.plan_activated",
      resourceType: "subscription",
      resourceId: params.organizationId,
      metadata: { planTier: params.planTier, amountCents: params.amountCents },
    });

    const orgRow = db
      .prepare(`select name, created_by from organizations where id = ?`)
      .get(params.organizationId) as { name: string; created_by: string } | undefined;
    const owner = orgRow ? getUserById(orgRow.created_by) : null;
    if (owner && orgRow) {
      const nextFunnelStage =
        params.planTier === "transformation"
          ? "TRANSFORM"
          : params.planTier === "partner_starter" ||
            params.planTier === "partner_pro" ||
            params.planTier === "white_label" ||
            params.planTier === "business"
          ? "EXPAND"
          : params.planTier === "intelligence" || params.planTier === "pro"
          ? "RETAIN"
          : "CONVERT";

      const leadRow = db
        .prepare(`select id, conversion_history from leads where email = ?`)
        .get(owner.email.toLowerCase()) as
        | { id: string; conversion_history: string }
        | undefined;
      if (leadRow) {
        const hist = JSON.parse(leadRow.conversion_history || "[]") as unknown[];
        hist.push({
          planTier: params.planTier,
          amountCents: params.amountCents,
          convertedAt: now,
        });
        db.prepare(
          `update leads set funnel_stage = ?, product_interest = ?, conversion_history = ?, updated_at = ? where id = ?`
        ).run(nextFunnelStage, params.planTier, JSON.stringify(hist), now, leadRow.id);
      }

      await sendTransactionalEmail({
        to: owner.email,
        organizationId: params.organizationId,
        template: "payment_receipt",
        subject: `ORGX Plan Activated: ${params.planTier.toUpperCase()} for ${orgRow.name}`,
        text: `Thank you. Your ORGX plan (${params.planTier}) is now active for ${orgRow.name}. Amount: $${(params.amountCents / 100).toFixed(2)}.`,
      });
    }
  }

  return { id: paymentId, planTier: params.planTier };
}

export function listPaymentsForOrganization(
  userId: string,
  organizationId: string
): Array<{
  id: string;
  planTier: string;
  amountCents: number;
  status: string;
  createdAt: string;
}> {
  requireOrgMembership(userId, organizationId);
  const db = getSqliteDb();
  const rows = db
    .prepare(
      `select id, plan_tier, amount_cents, status, created_at
       from payments where organization_id = ? order by created_at desc`
    )
    .all(organizationId) as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    id: String(r.id),
    planTier: String(r.plan_tier),
    amountCents: Number(r.amount_cents),
    status: String(r.status),
    createdAt: String(r.created_at),
  }));
}

export function recordGeneratedReport(params: {
  userId: string;
  assessmentId: string;
  organizationId: string;
  format: "canonical_json" | "pdf" | "pptx";
  methodologyVersion: string;
  checksum: string;
}): { id: string; createdAt: string } {
  const db = getSqliteDb();
  const id = randomUUID();
  const createdAt = new Date().toISOString();

  db.prepare(
    `insert into reports (id, assessment_id, organization_id, format, methodology_version, checksum, created_at)
     values (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    params.assessmentId,
    params.organizationId,
    params.format,
    params.methodologyVersion,
    params.checksum,
    createdAt
  );

  recordAuditLog({
    organizationId: params.organizationId,
    actorUserId: params.userId,
    action: `report.exported.${params.format}`,
    resourceType: "report",
    resourceId: id,
    metadata: { assessmentId: params.assessmentId, checksum: params.checksum },
  });

  return { id, createdAt };
}

export function listReportsForAssessment(
  userId: string,
  assessmentId: string
): Array<{
  id: string;
  format: string;
  methodologyVersion: string;
  checksum: string;
  createdAt: string;
}> {
  const assessment = getAssessmentForUser(userId, assessmentId);
  if (!assessment) throw new Error("FORBIDDEN_OR_NOT_FOUND");

  const db = getSqliteDb();
  const rows = db
    .prepare(
      `select id, format, methodology_version, checksum, created_at
       from reports where assessment_id = ? order by created_at desc`
    )
    .all(assessmentId) as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    id: String(r.id),
    format: String(r.format),
    methodologyVersion: String(r.methodology_version),
    checksum: String(r.checksum),
    createdAt: String(r.created_at),
  }));
}

export function listAgentRunsForAssessment(
  userId: string,
  assessmentId: string
): AgentRunRecord[] {
  const assessment = getAssessmentForUser(userId, assessmentId);
  if (!assessment) throw new Error("FORBIDDEN_OR_NOT_FOUND");

  const db = getSqliteDb();
  const rows = db
    .prepare(
      `select id, assessment_id, organization_id, agent_name, model_name, prompt_version, status, input_tokens, output_tokens, cost_usd, latency_ms, error_message, created_at
       from agent_runs
       where assessment_id = ?
       order by created_at asc`
    )
    .all(assessmentId) as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    id: String(r.id),
    assessmentId: String(r.assessment_id),
    organizationId: String(r.organization_id),
    agentName: String(r.agent_name),
    modelName: String(r.model_name),
    promptVersion: String(r.prompt_version),
    status: r.status as AgentRunRecord["status"],
    inputTokens: Number(r.input_tokens),
    outputTokens: Number(r.output_tokens),
    costUsd: Number(r.cost_usd),
    latencyMs: Number(r.latency_ms),
    errorMessage: r.error_message ? String(r.error_message) : null,
    createdAt: String(r.created_at),
  }));
}

export function deleteUserAccountAndOwnedData(userId: string): {
  deletedOrganizations: number;
  deletedUser: boolean;
} {
  const db = getSqliteDb();

  // Delete organizations exclusively created by this user (cascades profiles, assessments, reports)
  const ownedOrgs = db
    .prepare(`select id from organizations where created_by = ?`)
    .all(userId) as Array<{ id: string }>;

  for (const org of ownedOrgs) {
    db.prepare(`delete from organizations where id = ?`).run(org.id);
  }

  const userRes = db.prepare(`delete from users where id = ?`).run(userId);
  recordAuditLog({
    actorUserId: null,
    action: "account.gdpr_deleted",
    resourceType: "user",
    resourceId: userId,
    metadata: { deletedOrganizations: ownedOrgs.length },
  });

  return {
    deletedOrganizations: ownedOrgs.length,
    deletedUser: userRes.changes > 0,
  };
}

export function getAdminTelemetrySummary(): {
  totalUsers: number;
  totalOrganizations: number;
  totalAssessments: number;
  completedAssessments: number;
  averageScore: number | null;
  totalAgentRuns: number;
  totalCostUsd: number;
  qaRejections: number;
  paidOrganizations: number;
  totalRevenueUsd: number;
  emailsLogged: number;
  recentAuditLogs: Array<{
    id: string;
    action: string;
    resourceType: string;
    createdAt: string;
  }>;
  recentAgentRuns: Array<{
    id: string;
    agentName: string;
    modelName: string;
    status: string;
    latencyMs: number;
    costUsd: number;
    createdAt: string;
  }>;
} {
  const db = getSqliteDb();
  const users = db.prepare("select count(*) as c from users").get() as { c: number };
  const orgs = db.prepare("select count(*) as c from organizations").get() as {
    c: number;
  };
  const assessments = db
    .prepare("select count(*) as c from assessments")
    .get() as { c: number };
  const completed = db
    .prepare(
      "select count(*) as c, avg(overall_score) as avg_s from assessments where status = 'completed'"
    )
    .get() as { c: number; avg_s: number | null };
  const agentAgg = db
    .prepare(
      "select count(*) as c, coalesce(sum(cost_usd), 0) as total_cost, sum(case when status = 'rejected_qa' then 1 else 0 end) as rej from agent_runs"
    )
    .get() as { c: number; total_cost: number; rej: number | null };
  const paidAgg = db
    .prepare("select count(*) as c from subscriptions where plan_tier != 'free' and status = 'active'")
    .get() as { c: number };
  const revAgg = db
    .prepare("select coalesce(sum(amount_cents), 0) as total_cents from payments where status = 'succeeded'")
    .get() as { total_cents: number };
  const emailAgg = db
    .prepare("select count(*) as c from email_logs")
    .get() as { c: number };
  const logs = db
    .prepare(
      "select id, action, resource_type, created_at from audit_logs order by created_at desc limit 20"
    )
    .all() as Array<Record<string, unknown>>;
  const runs = db
    .prepare(
      "select id, agent_name, model_name, status, latency_ms, cost_usd, created_at from agent_runs order by created_at desc limit 20"
    )
    .all() as Array<Record<string, unknown>>;

  return {
    totalUsers: Number(users.c),
    totalOrganizations: Number(orgs.c),
    totalAssessments: Number(assessments.c),
    completedAssessments: Number(completed.c),
    averageScore:
      completed.avg_s != null ? Math.round(Number(completed.avg_s) * 10) / 10 : null,
    totalAgentRuns: Number(agentAgg.c),
    totalCostUsd: Math.round(Number(agentAgg.total_cost) * 1_000_000) / 1_000_000,
    qaRejections: Number(agentAgg.rej ?? 0),
    paidOrganizations: Number(paidAgg.c),
    totalRevenueUsd: Math.round((Number(revAgg.total_cents) / 100) * 100) / 100,
    emailsLogged: Number(emailAgg.c),
    recentAuditLogs: logs.map((l) => ({
      id: String(l.id),
      action: String(l.action),
      resourceType: String(l.resource_type),
      createdAt: String(l.created_at),
    })),
    recentAgentRuns: runs.map((r) => ({
      id: String(r.id),
      agentName: String(r.agent_name),
      modelName: String(r.model_name),
      status: String(r.status),
      latencyMs: Number(r.latency_ms),
      costUsd: Number(r.cost_usd),
      createdAt: String(r.created_at),
    })),
  };
}
