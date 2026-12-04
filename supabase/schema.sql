-- StudioSite initial schema. Run in the Supabase SQL editor.
create extension if not exists pgcrypto;

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  created_at timestamptz not null default now()
);

create table if not exists public.company_members (
  company_id uuid not null references public.companies(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'editor' check (role in ('owner','admin','editor','viewer')),
  created_at timestamptz not null default now(),
  primary key (company_id, user_id)
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  company_id uuid references public.companies(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 70),
  slug text not null unique,
  template text not null default 'professional' check (template in ('professional','minimal','bold')),
  content jsonb not null default '{}'::jsonb,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.custom_domains (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  domain text not null unique,
  verification_status text not null default 'pending' check (verification_status in ('pending','verified','failed')),
  created_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  provider text not null default 'payfast',
  provider_subscription_id text unique,
  plan text not null check (plan in ('starter','business','agency')),
  status text not null default 'pending' check (status in ('pending','active','past_due','cancelled')),
  current_period_end timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists projects_owner_updated_idx on public.projects(owner_id, updated_at desc);
create index if not exists domains_project_idx on public.custom_domains(project_id);

alter table public.companies enable row level security;
alter table public.company_members enable row level security;
alter table public.projects enable row level security;
alter table public.custom_domains enable row level security;
alter table public.subscriptions enable row level security;

-- Personal projects are private to their owner. Company collaboration policies
-- should be extended when team invitation flows are introduced.
create policy "Owners can read own projects" on public.projects for select using (auth.uid() = owner_id);
create policy "Owners can create own projects" on public.projects for insert with check (auth.uid() = owner_id);
create policy "Owners can update own projects" on public.projects for update using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "Owners can delete own projects" on public.projects for delete using (auth.uid() = owner_id);

create policy "Owners can manage own companies" on public.companies for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "Members can see their memberships" on public.company_members for select using (auth.uid() = user_id);
create policy "Owners can read own subscriptions" on public.subscriptions for select using (auth.uid() = owner_id);
create policy "Owners can read domains on own projects" on public.custom_domains for select using (
  exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid())
);

-- Create a private storage bucket named "site-assets" in Supabase Storage.
-- Restrict object paths to: <authenticated-user-id>/<project-id>/<filename>.
-- Add storage.objects policies in the Supabase dashboard before enabling uploads.
