import { randomUUID } from "node:crypto";
import { LLMInvoker } from "../agents/llm-provider";
import { getEntitlements } from "../billing/plans";
import {
  getOrganizationPlanTier,
  listAssessmentsForUser,
  recordAuditLog,
  requireOrgMembership,
} from "../db/repository";
import { getSqliteDb } from "../db/sqlite-store";
import { synthesizeRadarBriefing } from "./synthesizer";
import {
  CreateRadarSignalInput,
  RadarBriefingRecord,
  RadarCategory,
  RadarSignalRecord,
} from "./types";

const BASELINE_SIGNALS: Array<
  Omit<RadarSignalRecord, "id" | "publishedAt">
> = [
  {
    category: "organizational_innovation",
    title: "Modular Value-Stream Squads Replacing Matrix Coordination Layers",
    sourceLabel: "ORGX Systems Synthesis",
    sourceUrl: null,
    epistemicStatus: "inference",
    signalSummary:
      "High-velocity 25–150 person software firms are flattening middle-management coordination layers into outcome-aligned squads paired with shared platform tooling.",
    leaderImplications:
      "Audit management layers added purely to synchronize handoffs before hiring additional middle managers.",
    relevanceScore: 91,
  },
  {
    category: "ai_native_orgs",
    title: "AI-Native Operating Models Treat Workflows as Agent-Readable APIs",
    sourceLabel: "ORGX Architecture Brief",
    sourceUrl: null,
    epistemicStatus: "inference",
    signalSummary:
      "Companies embedding AI into core operations prioritize canonical identifiers, structured event logs, and documented exception rules over ad-hoc chat prompts.",
    leaderImplications:
      "Standardize core CRM/ticketing/repo schemas before expecting autonomous agents to handle multi-step operations reliably.",
    relevanceScore: 94,
  },
  {
    category: "agentic_business_models",
    title: "Service-as-Software: Productized Intelligence Without Consulting Headcount",
    sourceLabel: "ORGX Market Signal",
    sourceUrl: null,
    epistemicStatus: "hypothesis",
    signalSummary:
      "Advisory and professional service offerings are unbundling into self-service diagnostic platforms backed by bounded specialist agent pipelines.",
    leaderImplications:
      "Identify repeatable analytical deliverables currently gated by senior human hours and convert them into versioned, evidence-linked workflows.",
    relevanceScore: 88,
  },
  {
    category: "management_practices",
    title: "Explicit Type-1 vs Type-2 Decision Thresholds Outperform Static RACI Charts",
    sourceLabel: "ORGX Decision Intelligence",
    sourceUrl: null,
    epistemicStatus: "inference",
    signalSummary:
      "Written RACI matrices frequently fail when reversible operational choices still route back to founders due to unstated risk thresholds.",
    leaderImplications:
      "Replace generic accountability labels with numeric/scope thresholds distinguishing autonomous reversible bets from irreversible executive commitments.",
    relevanceScore: 92,
  },
  {
    category: "human_agent_collaboration",
    title: "Bounded Agent Scopes with Human Approval Gates Mitigate Governance Friction",
    sourceLabel: "ORGX Governance Pattern",
    sourceUrl: null,
    epistemicStatus: "fact",
    signalSummary:
      "Production human-agent teams restrict agents to read-only synthesis and draft generation while reserving customer commitments and security changes for human owners.",
    leaderImplications:
      "Define explicit permission boundaries and audit trails for every internal agent workflow before granting write access.",
    relevanceScore: 90,
  },
  {
    category: "automation_developments",
    title: "Schema-Validated Structured Outputs Replace Fragile Free-Text Agent Chains",
    sourceLabel: "ORGX Engineering Practice",
    sourceUrl: null,
    epistemicStatus: "fact",
    signalSummary:
      "Deterministic scoring engines paired with strict JSON schema validation and QA verification gates eliminate false-precision hallucinations in enterprise workflows.",
    leaderImplications:
      "Separate deterministic quantitative calculations from LLM synthesis so metrics remain reproducible and auditable.",
    relevanceScore: 89,
  },
  {
    category: "organizational_research",
    title: "Coordination Tax Grows Non-Linearly When Cross-Team Dependencies Stay Implicit",
    sourceLabel: "Complex Adaptive Systems Theory",
    sourceUrl: null,
    epistemicStatus: "inference",
    signalSummary:
      "Calendar gridlock and synchronous alignment meetings indicate tightly coupled team boundaries rather than healthy collaboration.",
    leaderImplications:
      "Measure weekly alignment meeting hours per lead as a leading indicator of structural coupling and unclear ownership.",
    relevanceScore: 87,
  },
  {
    category: "emerging_work_models",
    title: "Async Written Decision Memos Create Searchable Organizational Memory",
    sourceLabel: "ORGX Operating Rhythm",
    sourceUrl: null,
    epistemicStatus: "hypothesis",
    signalSummary:
      "Teams shifting status updates to structured async briefs simultaneously reclaim maker focus time and build structured context that AI agents can query.",
    leaderImplications:
      "Convert recurring weekly status meetings into asynchronous decision memos with explicit blockers and owners.",
    relevanceScore: 86,
  },
  {
    category: "strategic_foresight",
    title: "Double-Loop Learning Velocity Separates Adaptive Firms Under Uncertainty",
    sourceLabel: "Strategic Foresight Monitor",
    sourceUrl: null,
    epistemicStatus: "inference",
    signalSummary:
      "Organizations that pair bounded edge experimentation with systematic post-mortem habit upgrades adapt faster than centrally planned hierarchies.",
    leaderImplications:
      "Track concrete operating-habit changes per retrospective rather than treating retrospectives as status rituals.",
    relevanceScore: 85,
  },
];

export function seedBaselineRadarSignalsIfEmpty(): void {
  const db = getSqliteDb();
  const count = (db.prepare("select count(*) as c from radar_signals").get() as { c: number }).c;
  if (count > 0) return;

  const now = new Date().toISOString();
  const insert = db.prepare(
    `insert into radar_signals (id, category, title, source_label, source_url, epistemic_status, signal_summary, leader_implications, relevance_score, created_by, published_at, created_at)
     values (?, ?, ?, ?, ?, ?, ?, ?, ?, null, ?, ?)`
  );

  for (const sig of BASELINE_SIGNALS) {
    insert.run(
      randomUUID(),
      sig.category,
      sig.title,
      sig.sourceLabel,
      sig.sourceUrl,
      sig.epistemicStatus,
      sig.signalSummary,
      sig.leaderImplications,
      sig.relevanceScore,
      now,
      now
    );
  }
}

function mapSignalRow(r: Record<string, unknown>): RadarSignalRecord {
  return {
    id: String(r.id),
    category: r.category as RadarCategory,
    title: String(r.title),
    sourceLabel: String(r.source_label),
    sourceUrl: r.source_url ? String(r.source_url) : null,
    epistemicStatus: r.epistemic_status as RadarSignalRecord["epistemicStatus"],
    signalSummary: String(r.signal_summary),
    leaderImplications: String(r.leader_implications),
    relevanceScore: Number(r.relevance_score),
    publishedAt: String(r.published_at),
  };
}

export function listRadarSignals(category?: RadarCategory | null): RadarSignalRecord[] {
  seedBaselineRadarSignalsIfEmpty();
  const db = getSqliteDb();
  const rows = category
    ? (db
        .prepare(
          `select * from radar_signals where category = ? order by relevance_score desc, published_at desc`
        )
        .all(category) as Array<Record<string, unknown>>)
    : (db
        .prepare(
          `select * from radar_signals order by relevance_score desc, published_at desc`
        )
        .all() as Array<Record<string, unknown>>);

  return rows.map(mapSignalRow);
}

export function createRadarSignal(
  userId: string,
  input: CreateRadarSignalInput
): RadarSignalRecord {
  seedBaselineRadarSignalsIfEmpty();
  const db = getSqliteDb();
  const id = randomUUID();
  const now = new Date().toISOString();

  db.prepare(
    `insert into radar_signals (id, category, title, source_label, source_url, epistemic_status, signal_summary, leader_implications, relevance_score, created_by, published_at, created_at)
     values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    input.category,
    input.title.trim(),
    input.sourceLabel.trim(),
    input.sourceUrl ?? null,
    input.epistemicStatus,
    input.signalSummary.trim(),
    input.leaderImplications.trim(),
    input.relevanceScore,
    userId,
    now,
    now
  );

  recordAuditLog({
    actorUserId: userId,
    action: "radar.signal_created",
    resourceType: "radar_signal",
    resourceId: id,
    metadata: { category: input.category },
  });

  const row = db
    .prepare(`select * from radar_signals where id = ?`)
    .get(id) as Record<string, unknown>;
  return mapSignalRow(row);
}

export function listRadarBriefingsForOrg(
  userId: string,
  organizationId: string
): RadarBriefingRecord[] {
  requireOrgMembership(userId, organizationId);
  const db = getSqliteDb();
  const rows = db
    .prepare(
      `select * from radar_briefings where organization_id = ? order by created_at desc`
    )
    .all(organizationId) as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    id: String(r.id),
    organizationId: String(r.organization_id),
    title: String(r.title),
    focusCategory: r.focus_category ? (String(r.focus_category) as RadarCategory) : null,
    modelVersion: String(r.model_version),
    executiveSynthesis: String(r.executive_synthesis),
    strategicImplications: JSON.parse(String(r.strategic_implications)),
    recommendedExperiments: JSON.parse(String(r.recommended_experiments)),
    signalIds: JSON.parse(String(r.signal_ids)),
    createdAt: String(r.created_at),
  }));
}

export async function generateOrgRadarBriefing(params: {
  userId: string;
  organizationId: string;
  focusCategory?: RadarCategory | null;
  invoker?: LLMInvoker | null;
}): Promise<RadarBriefingRecord> {
  const { organization, profile } = requireOrgMembership(
    params.userId,
    params.organizationId
  );

  const planTier = getOrganizationPlanTier(organization.id);
  const entitlements = getEntitlements(planTier);
  if (!entitlements.canAccessRadarBriefings) {
    throw new Error("RADAR_SUBSCRIPTION_REQUIRED");
  }

  const signals = listRadarSignals(params.focusCategory);
  const assessments = listAssessmentsForUser(params.userId).filter(
    (a) => a.organizationId === organization.id && a.status === "completed"
  );
  const latestAssessment = assessments[0] ?? null;

  const synthesis = await synthesizeRadarBriefing({
    organization,
    profile,
    latestAssessment,
    signals,
    focusCategory: params.focusCategory,
    invoker: params.invoker,
  });

  const db = getSqliteDb();
  const id = randomUUID();
  const now = new Date().toISOString();

  db.prepare(
    `insert into radar_briefings
      (id, organization_id, created_by, title, focus_category, model_version, executive_synthesis, strategic_implications, recommended_experiments, signal_ids, created_at)
     values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    organization.id,
    params.userId,
    synthesis.title,
    params.focusCategory ?? null,
    synthesis.modelVersion,
    synthesis.executiveSynthesis,
    JSON.stringify(synthesis.strategicImplications),
    JSON.stringify(synthesis.recommendedExperiments),
    JSON.stringify(synthesis.signalIds),
    now
  );

  // Record telemetry in shared agent_runs table
  db.prepare(
    `insert into agent_runs (id, assessment_id, organization_id, agent_name, model_name, prompt_version, status, input_tokens, output_tokens, cost_usd, latency_ms, error_message, created_at)
     values (?, null, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    randomUUID(),
    organization.id,
    synthesis.telemetry.agentName,
    synthesis.telemetry.modelName,
    synthesis.telemetry.promptVersion,
    synthesis.telemetry.status,
    synthesis.telemetry.inputTokens,
    synthesis.telemetry.outputTokens,
    synthesis.telemetry.costUsd,
    synthesis.telemetry.latencyMs,
    synthesis.telemetry.errorMessage,
    now
  );

  recordAuditLog({
    organizationId: organization.id,
    actorUserId: params.userId,
    action: "radar.briefing_generated",
    resourceType: "radar_briefing",
    resourceId: id,
    metadata: { modelVersion: synthesis.modelVersion, signalCount: synthesis.signalIds.length },
  });

  return listRadarBriefingsForOrg(params.userId, organization.id)[0];
}
