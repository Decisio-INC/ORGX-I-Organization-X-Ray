-- Product 8: Strategic Futures Simulator
-- Reuses shared organizations, users, assessments, and agent_runs tables.

create table if not exists public.strategic_future_scenarios (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  created_by uuid not null references public.users(id) on delete restrict,
  horizon_months integer not null,
  macro_regime text not null,
  ai_disruption_velocity text not null,
  target_growth_pct numeric(6,2) not null,
  model_version text not null,
  baseline_resilience_score numeric(5,2) not null,
  scenarios jsonb not null default '[]'::jsonb,
  strategic_hedges jsonb not null default '[]'::jsonb,
  checksum text not null,
  created_at timestamptz not null default now()
);

alter table public.strategic_future_scenarios enable row level security;

create policy "Org scoped access - strategic_future_scenarios"
  on public.strategic_future_scenarios for all
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));
