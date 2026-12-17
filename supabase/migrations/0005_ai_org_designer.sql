-- Product 5: AI Organization Designer
-- Reuses shared organizations, users, diagnostics, and agent_runs tables.

create table if not exists public.org_design_blueprints (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  created_by uuid not null references public.users(id) on delete restrict,
  design_goal text not null,
  target_headcount_band text not null,
  automation_ambition text not null,
  model_version text not null,
  recommended_option_index integer not null,
  executive_rationale text not null,
  options jsonb not null default '[]'::jsonb,
  transition_guardrails jsonb not null default '[]'::jsonb,
  checksum text not null,
  created_at timestamptz not null default now()
);

alter table public.org_design_blueprints enable row level security;

create policy "Org scoped access - org_design_blueprints"
  on public.org_design_blueprints for all
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));
