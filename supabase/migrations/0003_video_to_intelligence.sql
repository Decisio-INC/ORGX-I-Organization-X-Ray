-- Product 3: Video-to-Intelligence
-- Reuses shared organizations, users, subscriptions, and agent_runs tables.

create table if not exists public.intelligence_media_briefs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  created_by uuid not null references public.users(id) on delete restrict,
  source_type text not null check (source_type in ('video', 'podcast', 'webinar', 'transcript', 'authorized_url')),
  title text not null,
  source_url text,
  authorized_rights_confirmed boolean not null default false,
  transcript_excerpt text not null,
  model_version text not null,
  executive_summary text not null,
  key_ideas jsonb not null default '[]'::jsonb,
  concepts_and_frameworks jsonb not null default '[]'::jsonb,
  strategic_insights jsonb not null default '[]'::jsonb,
  organizational_implications jsonb not null default '[]'::jsonb,
  actionable_recommendations jsonb not null default '[]'::jsonb,
  structured_knowledge jsonb not null default '{}'::jsonb,
  checksum text not null,
  created_at timestamptz not null default now()
);

alter table public.intelligence_media_briefs enable row level security;

create policy "Org scoped access - intelligence_media_briefs"
  on public.intelligence_media_briefs for all
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));
