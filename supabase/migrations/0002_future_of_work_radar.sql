-- Product 2: Future of Work Radar
-- Reuses shared organizations, users, subscriptions, and agent_runs tables.

create table if not exists public.radar_signals (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in (
    'organizational_innovation',
    'ai_native_orgs',
    'agentic_business_models',
    'management_practices',
    'human_agent_collaboration',
    'automation_developments',
    'organizational_research',
    'emerging_work_models',
    'strategic_foresight'
  )),
  title text not null,
  source_label text not null,
  source_url text,
  epistemic_status text not null check (epistemic_status in ('fact', 'inference', 'hypothesis')),
  signal_summary text not null,
  leader_implications text not null,
  relevance_score integer not null check (relevance_score between 1 and 100),
  created_by uuid references public.users(id) on delete set null,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.radar_briefings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  created_by uuid not null references public.users(id) on delete restrict,
  title text not null,
  focus_category text,
  model_version text not null,
  executive_synthesis text not null,
  strategic_implications jsonb not null default '[]'::jsonb,
  recommended_experiments jsonb not null default '[]'::jsonb,
  signal_ids jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.radar_signals enable row level security;
alter table public.radar_briefings enable row level security;

create policy "Authenticated users can read radar signals"
  on public.radar_signals for select
  using (auth.role() = 'authenticated');

create policy "Org scoped access - radar_briefings"
  on public.radar_briefings for all
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));
