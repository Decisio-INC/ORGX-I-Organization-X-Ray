import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

let dbInstance: DatabaseSync | null = null;
let currentDbPath: string | null = null;

export function getSqliteDb(customPath?: string): DatabaseSync {
  const defaultPath = process.env.VERCEL
    ? path.join("/tmp", "orgx-dev.sqlite")
    : path.join(process.cwd(), "data", "orgx-dev.sqlite");
  const resolvedPath =
    customPath ??
    process.env.ORGX_SQLITE_PATH ??
    defaultPath;

  if (dbInstance && currentDbPath === resolvedPath) {
    return dbInstance;
  }

  if (resolvedPath !== ":memory:") {
    mkdirSync(path.dirname(resolvedPath), { recursive: true });
  }

  const db = new DatabaseSync(resolvedPath);
  db.exec(`
    pragma journal_mode = WAL;
    pragma foreign_keys = ON;

    create table if not exists users (
      id text primary key,
      email text not null unique,
      full_name text not null,
      role_title text,
      password_hash text not null,
      created_at text not null
    );

    create table if not exists organizations (
      id text primary key,
      name text not null,
      slug text not null unique,
      created_by text not null references users(id) on delete restrict,
      created_at text not null
    );

    create table if not exists organization_members (
      id text primary key,
      organization_id text not null references organizations(id) on delete cascade,
      user_id text not null references users(id) on delete cascade,
      role text not null,
      created_at text not null,
      unique (organization_id, user_id)
    );

    create table if not exists company_profiles (
      id text primary key,
      organization_id text not null unique references organizations(id) on delete cascade,
      industry text not null,
      headcount_band text not null,
      growth_stage text not null,
      operating_model_type text not null,
      primary_geography text not null,
      founded_year integer,
      primary_challenge text not null,
      updated_at text not null
    );

    create table if not exists assessments (
      id text primary key,
      organization_id text not null references organizations(id) on delete cascade,
      created_by text not null references users(id) on delete restrict,
      title text not null,
      status text not null,
      methodology_version text not null,
      model_version text not null,
      prompt_version text not null,
      overall_score real,
      maturity_band text,
      evidence_coverage real,
      confidence_score real,
      contradiction_count integer not null default 0,
      canonical_diagnostic text,
      submitted_at text,
      completed_at text,
      created_at text not null,
      updated_at text not null
    );

    create table if not exists assessment_answers (
      id text primary key,
      assessment_id text not null references assessments(id) on delete cascade,
      organization_id text not null references organizations(id) on delete cascade,
      question_id text not null,
      dimension_key text not null,
      numeric_value integer,
      selected_option text,
      text_evidence text,
      confidence_self_rating text not null default 'medium',
      answered_by text references users(id) on delete set null,
      updated_at text not null,
      unique (assessment_id, question_id)
    );

    create table if not exists subscriptions (
      id text primary key,
      organization_id text not null unique references organizations(id) on delete cascade,
      plan_tier text not null default 'free',
      status text not null default 'active',
      stripe_customer_id text,
      stripe_subscription_id text,
      created_at text not null,
      updated_at text not null
    );

    create table if not exists payments (
      id text primary key,
      organization_id text not null references organizations(id) on delete cascade,
      plan_tier text not null,
      amount_cents integer not null,
      currency text not null default 'usd',
      status text not null,
      stripe_checkout_session_id text unique,
      stripe_payment_intent_id text,
      created_at text not null
    );

    create table if not exists email_logs (
      id text primary key,
      organization_id text references organizations(id) on delete set null,
      recipient_email text not null,
      template text not null,
      subject text not null,
      body_preview text not null,
      status text not null,
      created_at text not null
    );

    create table if not exists audit_logs (
      id text primary key,
      organization_id text,
      actor_user_id text,
      action text not null,
      resource_type text not null,
      resource_id text,
      metadata text not null,
      created_at text not null
    );

    create table if not exists product_events (
      id text primary key,
      organization_id text,
      user_id text,
      event_name text not null,
      properties text not null,
      created_at text not null
    );

    create table if not exists agent_runs (
      id text primary key,
      assessment_id text references assessments(id) on delete cascade,
      organization_id text references organizations(id) on delete cascade,
      agent_name text not null,
      model_name text not null,
      prompt_version text not null,
      status text not null,
      input_tokens integer not null default 0,
      output_tokens integer not null default 0,
      cost_usd real not null default 0,
      latency_ms integer not null default 0,
      error_message text,
      created_at text not null
    );

    create table if not exists agent_messages (
      id text primary key,
      agent_run_id text not null references agent_runs(id) on delete cascade,
      organization_id text references organizations(id) on delete cascade,
      role text not null,
      payload text not null,
      created_at text not null
    );

    create table if not exists findings (
      id text primary key,
      assessment_id text not null references assessments(id) on delete cascade,
      organization_id text not null references organizations(id) on delete cascade,
      dimension_key text not null,
      epistemic_status text not null,
      severity text not null,
      title text not null,
      summary text not null,
      evidence_ids text not null,
      confidence real not null,
      created_at text not null
    );

    create table if not exists recommendations (
      id text primary key,
      assessment_id text not null references assessments(id) on delete cascade,
      organization_id text not null references organizations(id) on delete cascade,
      dimension_key text not null,
      priority text not null,
      complexity text not null,
      title text not null,
      what_is_happening text not null,
      why_it_matters text not null,
      expected_benefit text not null,
      suggested_next_action text not null,
      risks_and_dependencies text not null,
      evidence_ids text not null,
      created_at text not null
    );

    create table if not exists automation_opportunities (
      id text primary key,
      assessment_id text not null references assessments(id) on delete cascade,
      organization_id text not null references organizations(id) on delete cascade,
      workflow_name text not null,
      agent_pattern text not null,
      suitability_score real not null,
      implementation_complexity text not null,
      estimated_hours_saved_weekly real not null,
      assumptions text not null,
      governance_risks text not null,
      evidence_ids text not null,
      created_at text not null
    );

    create table if not exists transformation_roadmaps (
      id text primary key,
      assessment_id text not null references assessments(id) on delete cascade,
      organization_id text not null references organizations(id) on delete cascade,
      horizon text not null,
      objective text not null,
      initiatives text not null,
      success_metrics text not null,
      created_at text not null
    );

    create table if not exists reports (
      id text primary key,
      assessment_id text not null references assessments(id) on delete cascade,
      organization_id text not null references organizations(id) on delete cascade,
      format text not null,
      methodology_version text not null,
      checksum text not null,
      created_at text not null
    );

    create table if not exists improvement_proposals (
      id text primary key,
      source_agent text not null,
      category text not null,
      title text not null,
      rationale text not null,
      suggested_action text not null,
      requires_human_approval integer not null default 1,
      status text not null default 'pending_review',
      created_at text not null
    );

    create table if not exists radar_signals (
      id text primary key,
      category text not null,
      title text not null,
      source_label text not null,
      source_url text,
      epistemic_status text not null,
      signal_summary text not null,
      leader_implications text not null,
      relevance_score integer not null,
      created_by text,
      published_at text not null,
      created_at text not null
    );

    create table if not exists radar_briefings (
      id text primary key,
      organization_id text not null references organizations(id) on delete cascade,
      created_by text not null references users(id) on delete restrict,
      title text not null,
      focus_category text,
      model_version text not null,
      executive_synthesis text not null,
      strategic_implications text not null,
      recommended_experiments text not null,
      signal_ids text not null,
      created_at text not null
    );

    create table if not exists intelligence_media_briefs (
      id text primary key,
      organization_id text not null references organizations(id) on delete cascade,
      created_by text not null references users(id) on delete restrict,
      source_type text not null,
      title text not null,
      source_url text,
      authorized_rights_confirmed integer not null default 1,
      transcript_excerpt text not null,
      model_version text not null,
      executive_summary text not null,
      key_ideas text not null,
      concepts_and_frameworks text not null,
      strategic_insights text not null,
      organizational_implications text not null,
      actionable_recommendations text not null,
      structured_knowledge text not null,
      checksum text not null,
      created_at text not null
    );

    create table if not exists ai_readiness_assessments (
      id text primary key,
      organization_id text not null references organizations(id) on delete cascade,
      created_by text not null references users(id) on delete restrict,
      model_version text not null,
      overall_readiness_score real not null,
      readiness_band text not null,
      pillar_scores text not null,
      governance_gaps text not null,
      pilot_blueprint text not null,
      checksum text not null,
      created_at text not null
    );

    create table if not exists org_design_blueprints (
      id text primary key,
      organization_id text not null references organizations(id) on delete cascade,
      created_by text not null references users(id) on delete restrict,
      design_goal text not null,
      target_headcount_band text not null,
      automation_ambition text not null,
      model_version text not null,
      recommended_option_index integer not null,
      executive_rationale text not null,
      options text not null,
      transition_guardrails text not null,
      checksum text not null,
      created_at text not null
    );

    create table if not exists team_simulations (
      id text primary key,
      organization_id text not null references organizations(id) on delete cascade,
      created_by text not null references users(id) on delete restrict,
      team_name text not null,
      team_domain text not null,
      human_count integer not null,
      agent_count integer not null,
      approval_policy text not null,
      model_version text not null,
      throughput_gain_pct real not null,
      human_review_load_hours real not null,
      escalation_risk_score real not null,
      coordination_overhead_pct real not null,
      responsibility_matrix text not null,
      failure_modes text not null,
      operating_recommendations text not null,
      checksum text not null,
      created_at text not null
    );

    create table if not exists automation_roi_analyses (
      id text primary key,
      organization_id text not null references organizations(id) on delete cascade,
      created_by text not null references users(id) on delete restrict,
      workflow_name text not null,
      model_version text not null,
      annual_gross_savings_usd real not null,
      annual_total_cost_usd real not null,
      annual_net_benefit_usd real not null,
      roi_pct real not null,
      payback_months real,
      hours_reclaimed_yearly real not null,
      scenarios text not null,
      explicit_assumptions text not null,
      risks_and_controls text not null,
      checksum text not null,
      created_at text not null
    );

    create table if not exists strategic_future_scenarios (
      id text primary key,
      organization_id text not null references organizations(id) on delete cascade,
      created_by text not null references users(id) on delete restrict,
      horizon_months integer not null,
      macro_regime text not null,
      ai_disruption_velocity text not null,
      target_growth_pct real not null,
      model_version text not null,
      baseline_resilience_score real not null,
      scenarios text not null,
      strategic_hedges text not null,
      checksum text not null,
      created_at text not null
    );

    create table if not exists leads (
      id text primary key,
      email text not null unique,
      full_name text,
      company_name text not null,
      company_size text not null,
      industry text not null,
      lead_source text not null default 'direct',
      funnel_stage text not null default 'CAPTURE',
      qualification_tier text not null default 'standard',
      product_interest text not null default 'deep_diagnostic',
      marketing_consent integer not null default 0,
      consent_timestamp text,
      unsubscribed integer not null default 0,
      preliminary_score real,
      health_check_summary text,
      conversion_history text not null default '[]',
      created_at text not null,
      updated_at text not null
    );

    create table if not exists health_checks (
      id text primary key,
      lead_id text references leads(id) on delete set null,
      answers_json text not null,
      result_json text not null,
      created_at text not null
    );

    create table if not exists email_sequences (
      id text primary key,
      lead_id text not null references leads(id) on delete cascade,
      step_day integer not null,
      template_key text not null,
      subject text not null,
      body_preview text not null,
      requires_marketing_consent integer not null default 1,
      status text not null default 'queued',
      scheduled_for text not null,
      sent_at text,
      created_at text not null
    );
  `);

  dbInstance = db;
  currentDbPath = resolvedPath;
  return db;
}

export function resetSqliteForTests(): void {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
    currentDbPath = null;
  }
}
