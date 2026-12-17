-- Migration 0009: Value Chain CRM Leads, Free Health Checks & Permission-Aware Email Sequences
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  full_name text,
  company_name text not null,
  company_size text not null,
  industry text not null,
  lead_source text not null default 'direct',
  funnel_stage text not null default 'CAPTURE',
  qualification_tier text not null default 'standard',
  product_interest text not null default 'deep_diagnostic',
  marketing_consent boolean not null default false,
  consent_timestamp timestamptz,
  unsubscribed boolean not null default false,
  preliminary_score numeric(5,2),
  health_check_summary jsonb,
  conversion_history jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.health_checks (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references public.leads(id) on delete set null,
  answers jsonb not null,
  result jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.email_sequences (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  step_day integer not null,
  template_key text not null,
  subject text not null,
  body_preview text not null,
  requires_marketing_consent boolean not null default true,
  status text not null default 'queued',
  scheduled_for timestamptz not null,
  sent_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.leads enable row level security;
alter table public.health_checks enable row level security;
alter table public.email_sequences enable row level security;
