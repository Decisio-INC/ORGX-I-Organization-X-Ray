-- Product 4: AI Readiness Assessment
-- Reuses shared organizations, users, and agent_runs tables.

create table if not exists public.ai_readiness_assessments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  created_by uuid not null references public.users(id) on delete restrict,
  model_version text not null,
  overall_readiness_score numeric(5,2) not null,
  readiness_band text not null check (readiness_band in ('Not Ready', 'Experimental', 'Pilot-Ready', 'Production-Ready', 'AI-Native')),
  pillar_scores jsonb not null default '[]'::jsonb,
  governance_gaps jsonb not null default '[]'::jsonb,
  pilot_blueprint jsonb not null default '{}'::jsonb,
  checksum text not null,
  created_at timestamptz not null default now()
);

alter table public.ai_readiness_assessments enable row level security;

create policy "Org scoped access - ai_readiness_assessments"
  on public.ai_readiness_assessments for all
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));
