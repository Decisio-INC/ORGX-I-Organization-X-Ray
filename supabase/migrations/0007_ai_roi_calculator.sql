-- Product 7: AI Automation ROI Calculator
-- Reuses shared organizations, users, and agent_runs tables.

create table if not exists public.automation_roi_analyses (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  created_by uuid not null references public.users(id) on delete restrict,
  workflow_name text not null,
  model_version text not null,
  annual_gross_savings_usd numeric(12,2) not null,
  annual_total_cost_usd numeric(12,2) not null,
  annual_net_benefit_usd numeric(12,2) not null,
  roi_pct numeric(8,2) not null,
  payback_months numeric(6,2),
  hours_reclaimed_yearly numeric(10,1) not null,
  scenarios jsonb not null default '[]'::jsonb,
  explicit_assumptions jsonb not null default '[]'::jsonb,
  risks_and_controls jsonb not null default '[]'::jsonb,
  checksum text not null,
  created_at timestamptz not null default now()
);

alter table public.automation_roi_analyses enable row level security;

create policy "Org scoped access - automation_roi_analyses"
  on public.automation_roi_analyses for all
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));
