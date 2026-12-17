-- ORGX — Organization X-Ray
-- Canonical Database Schema (v1.0.0)
-- Covers all 19 foundational entities with strict multi-tenant Row Level Security (RLS).

create extension if not exists "pgcrypto";

-- 1. USERS (mirrors auth.users for application profile & GDPR deletion tracking)
create table if not exists public.users (
  id uuid primary key,
  email text not null unique,
  full_name text not null,
  role_title text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. ORGANIZATIONS (tenant root)
create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_by uuid not null references public.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. ORGANIZATION MEMBERS (tenant membership & RBAC)
create table if not exists public.organization_members (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  role text not null check (role in ('owner', 'admin', 'member', 'advisor')),
  created_at timestamptz not null default now(),
  unique (organization_id, user_id)
);

-- 4. COMPANY PROFILES
create table if not exists public.company_profiles (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null unique references public.organizations(id) on delete cascade,
  industry text not null,
  headcount_band text not null check (headcount_band in ('1-9', '10-25', '26-75', '76-200', '201+')),
  growth_stage text not null check (growth_stage in ('pre-seed', 'seed', 'series-a', 'series-b-plus', 'profitable-scaleup', 'services')),
  operating_model_type text not null check (operating_model_type in ('functional-hierarchy', 'product-squads', 'matrix', 'network-adaptive', 'founder-hub')),
  primary_geography text not null default 'International',
  founded_year integer,
  primary_challenge text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. ASSESSMENTS
create table if not exists public.assessments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  created_by uuid not null references public.users(id) on delete restrict,
  title text not null,
  status text not null check (status in ('draft', 'submitted', 'scoring', 'analyzing', 'completed', 'failed')) default 'draft',
  methodology_version text not null default '1.0.0',
  model_version text not null default 'deterministic-only',
  prompt_version text not null default 'none',
  overall_score numeric(5,2),
  maturity_band text check (maturity_band in ('Critical', 'Developing', 'Established', 'Advanced', 'Leading')),
  evidence_coverage numeric(5,2),
  confidence_score numeric(5,2),
  contradiction_count integer not null default 0,
  canonical_diagnostic jsonb,
  submitted_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. ASSESSMENT ANSWERS
create table if not exists public.assessment_answers (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  question_id text not null,
  dimension_key text not null check (dimension_key in ('structure', 'decision_making', 'collaboration', 'operational_flow', 'adaptability', 'ai_readiness')),
  numeric_value integer check (numeric_value between 1 and 5),
  selected_option text,
  text_evidence text,
  confidence_self_rating text check (confidence_self_rating in ('high', 'medium', 'low')) default 'medium',
  answered_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (assessment_id, question_id)
);

-- 7. DIAGNOSTIC DIMENSIONS
create table if not exists public.diagnostic_dimensions (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  dimension_key text not null check (dimension_key in ('structure', 'decision_making', 'collaboration', 'operational_flow', 'adaptability', 'ai_readiness')),
  dimension_label text not null,
  score numeric(5,2) not null,
  maturity_band text not null check (maturity_band in ('Critical', 'Developing', 'Established', 'Advanced', 'Leading')),
  evidence_coverage numeric(5,2) not null,
  confidence_score numeric(5,2) not null,
  contradictions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  unique (assessment_id, dimension_key)
);

-- 8. EVIDENCE ITEMS
create table if not exists public.evidence_items (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  source_type text not null check (source_type in ('questionnaire_answer', 'company_profile', 'uploaded_document', 'system_signal')),
  source_ref text not null,
  dimension_key text not null,
  claim text not null,
  polarity text not null check (polarity in ('strength', 'friction', 'neutral', 'contradiction')),
  weight numeric(4,2) not null default 1.0,
  created_at timestamptz not null default now()
);

-- 9. FINDINGS
create table if not exists public.findings (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  dimension_key text not null,
  epistemic_status text not null check (epistemic_status in ('fact', 'inference', 'hypothesis')),
  severity text not null check (severity in ('critical', 'high', 'moderate', 'positive')),
  title text not null,
  summary text not null,
  evidence_ids jsonb not null default '[]'::jsonb,
  confidence numeric(5,2) not null default 75.0,
  created_at timestamptz not null default now()
);

-- 10. RECOMMENDATIONS
create table if not exists public.recommendations (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  dimension_key text not null,
  priority text not null check (priority in ('P0', 'P1', 'P2')),
  complexity text not null check (complexity in ('low', 'medium', 'high')),
  title text not null,
  what_is_happening text not null,
  why_it_matters text not null,
  expected_benefit text not null,
  suggested_next_action text not null,
  risks_and_dependencies text not null,
  evidence_ids jsonb not null default '[]'::jsonb,
  status text not null check (status in ('open', 'in_progress', 'completed', 'dismissed')) default 'open',
  created_at timestamptz not null default now()
);

-- 11. AUTOMATION OPPORTUNITIES
create table if not exists public.automation_opportunities (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  workflow_name text not null,
  agent_pattern text not null,
  suitability_score numeric(5,2) not null,
  implementation_complexity text not null check (implementation_complexity in ('low', 'medium', 'high')),
  estimated_hours_saved_weekly numeric(6,1) not null default 0,
  assumptions text not null,
  governance_risks text not null,
  evidence_ids jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 12. TRANSFORMATION ROADMAPS
create table if not exists public.transformation_roadmaps (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  horizon text not null check (horizon in ('30_day', '60_day', '90_day')),
  objective text not null,
  initiatives jsonb not null default '[]'::jsonb,
  success_metrics jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 13. REPORTS
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  format text not null check (format in ('canonical_json', 'pdf', 'pptx')),
  storage_path text,
  methodology_version text not null,
  checksum text not null,
  created_at timestamptz not null default now()
);

-- 14. SUBSCRIPTIONS
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  plan_tier text not null check (plan_tier in ('free', 'explorer', 'pro', 'business')) default 'free',
  status text not null check (status in ('active', 'trialing', 'past_due', 'canceled')) default 'active',
  stripe_customer_id text,
  stripe_subscription_id text,
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 15. PAYMENTS
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  plan_tier text not null,
  amount_cents integer not null,
  currency text not null default 'usd',
  status text not null check (status in ('pending', 'succeeded', 'failed', 'refunded')),
  stripe_checkout_session_id text,
  stripe_payment_intent_id text,
  created_at timestamptz not null default now()
);

-- 16. AGENT RUNS
create table if not exists public.agent_runs (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid references public.assessments(id) on delete cascade,
  organization_id uuid references public.organizations(id) on delete cascade,
  agent_name text not null,
  model_name text not null,
  prompt_version text not null,
  status text not null check (status in ('queued', 'running', 'succeeded', 'failed', 'rejected_qa')),
  input_tokens integer not null default 0,
  output_tokens integer not null default 0,
  cost_usd numeric(10,6) not null default 0,
  latency_ms integer not null default 0,
  error_message text,
  created_at timestamptz not null default now()
);

-- 17. AGENT MESSAGES
create table if not exists public.agent_messages (
  id uuid primary key default gen_random_uuid(),
  agent_run_id uuid not null references public.agent_runs(id) on delete cascade,
  organization_id uuid references public.organizations(id) on delete cascade,
  role text not null check (role in ('system', 'orchestrator', 'agent', 'qa_gate')),
  payload jsonb not null,
  created_at timestamptz not null default now()
);

-- 18. AUDIT LOGS
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete set null,
  actor_user_id uuid references public.users(id) on delete set null,
  action text not null,
  resource_type text not null,
  resource_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 19. PRODUCT EVENTS
create table if not exists public.product_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete set null,
  user_id uuid references public.users(id) on delete set null,
  event_name text not null,
  properties jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- INDEXES
create index if not exists idx_org_members_user on public.organization_members(user_id);
create index if not exists idx_assessments_org on public.assessments(organization_id);
create index if not exists idx_answers_assessment on public.assessment_answers(assessment_id);
create index if not exists idx_evidence_assessment on public.evidence_items(assessment_id);
create index if not exists idx_findings_assessment on public.findings(assessment_id);
create index if not exists idx_recommendations_assessment on public.recommendations(assessment_id);
create index if not exists idx_agent_runs_assessment on public.agent_runs(assessment_id);
create index if not exists idx_audit_logs_org on public.audit_logs(organization_id);

-- TENANT ISOLATION HELPER
create or replace function public.is_org_member(target_org_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.organization_members m
    where m.organization_id = target_org_id
      and m.user_id = auth.uid()
  );
$$;

-- ENABLE RLS ON ALL TENANT TABLES
alter table public.users enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.company_profiles enable row level security;
alter table public.assessments enable row level security;
alter table public.assessment_answers enable row level security;
alter table public.diagnostic_dimensions enable row level security;
alter table public.evidence_items enable row level security;
alter table public.findings enable row level security;
alter table public.recommendations enable row level security;
alter table public.automation_opportunities enable row level security;
alter table public.transformation_roadmaps enable row level security;
alter table public.reports enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payments enable row level security;
alter table public.agent_runs enable row level security;
alter table public.agent_messages enable row level security;
alter table public.audit_logs enable row level security;
alter table public.product_events enable row level security;

-- RLS POLICIES
create policy "Users can view and update own record"
  on public.users for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Members can view their organizations"
  on public.organizations for select
  using (public.is_org_member(id));

create policy "Authenticated users can create organizations"
  on public.organizations for insert
  with check (auth.uid() = created_by);

create policy "Members can view org membership"
  on public.organization_members for select
  using (public.is_org_member(organization_id));

create policy "Org scoped access - company_profiles"
  on public.company_profiles for all
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

create policy "Org scoped access - assessments"
  on public.assessments for all
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

create policy "Org scoped access - assessment_answers"
  on public.assessment_answers for all
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

create policy "Org scoped access - diagnostic_dimensions"
  on public.diagnostic_dimensions for all
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

create policy "Org scoped access - evidence_items"
  on public.evidence_items for all
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

create policy "Org scoped access - findings"
  on public.findings for all
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

create policy "Org scoped access - recommendations"
  on public.recommendations for all
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

create policy "Org scoped access - automation_opportunities"
  on public.automation_opportunities for all
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

create policy "Org scoped access - transformation_roadmaps"
  on public.transformation_roadmaps for all
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

create policy "Org scoped access - reports"
  on public.reports for select
  using (public.is_org_member(organization_id));

create policy "Org scoped access - subscriptions"
  on public.subscriptions for select
  using (public.is_org_member(organization_id));

create policy "Org scoped access - payments"
  on public.payments for select
  using (public.is_org_member(organization_id));

create policy "Org scoped access - agent_runs"
  on public.agent_runs for select
  using (public.is_org_member(organization_id));

create policy "Org scoped access - agent_messages"
  on public.agent_messages for select
  using (public.is_org_member(organization_id));

create policy "Org scoped access - audit_logs"
  on public.audit_logs for select
  using (public.is_org_member(organization_id));

create policy "Org scoped access - product_events"
  on public.product_events for insert
  with check (auth.uid() = user_id);
