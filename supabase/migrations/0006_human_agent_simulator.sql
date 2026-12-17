-- Product 6: Human-Agent Team Simulator
-- Reuses shared organizations, users, and agent_runs tables.

create table if not exists public.team_simulations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  created_by uuid not null references public.users(id) on delete restrict,
  team_name text not null,
  team_domain text not null,
  human_count integer not null,
  agent_count integer not null,
  approval_policy text not null,
  model_version text not null,
  throughput_gain_pct numeric(6,2) not null,
  human_review_load_hours numeric(6,2) not null,
  escalation_risk_score numeric(5,2) not null,
  coordination_overhead_pct numeric(5,2) not null,
  responsibility_matrix jsonb not null default '[]'::jsonb,
  failure_modes jsonb not null default '[]'::jsonb,
  operating_recommendations jsonb not null default '[]'::jsonb,
  checksum text not null,
  created_at timestamptz not null default now()
);

alter table public.team_simulations enable row level security;

create policy "Org scoped access - team_simulations"
  on public.team_simulations for all
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));
