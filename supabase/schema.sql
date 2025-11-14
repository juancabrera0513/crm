
-- SCHEMA for Domi MVP CRM (Supabase / Postgres)

-- 1) Profiles (rol por usuario)
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text check (role in ('admin','manager','agent')) default 'agent',
  created_at timestamptz default now()
);

-- 2) Leads
create table if not exists public.leads (
  id bigint generated always as identity primary key,
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  phone text,
  website text,
  field1 text,
  field2 text,
  status text not null default 'NEW' check (
    status in ('NEW','PENDING','CONTACTED','QUALIFIED','UNREACHABLE','DO_NOT_CONTACT','WON','LOST')
  ),
  source text,
  last_contacted_at timestamptz,
  created_at timestamptz default now()
);

-- 3) Activities
create table if not exists public.activities (
  id bigint generated always as identity primary key,
  lead_id bigint not null references public.leads(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('CALL','EMAIL','SMS','NOTE')),
  note text,
  created_at timestamptz default now()
);

-- Helpful index
create index if not exists idx_leads_owner on public.leads(owner_id);
create index if not exists idx_activities_lead on public.activities(lead_id);

-- 4) Default owner_id trigger (set to auth.uid() if null)
create or replace function public.set_owner_id()
returns trigger
language plpgsql
security definer
as $$
begin
  if new.owner_id is null then
    new.owner_id := auth.uid();
  end if;
  return new;
end;
$$;

drop trigger if exists trg_set_owner_id on public.leads;
create trigger trg_set_owner_id
before insert on public.leads
for each row
execute function public.set_owner_id();

-- 5) RLS
alter table public.profiles enable row level security;
alter table public.leads enable row level security;
alter table public.activities enable row level security;

-- Admin check inline (avoid custom function for simplicity)
-- Leads policies
drop policy if exists leads_select on public.leads;
create policy leads_select on public.leads
for select using (
  owner_id = auth.uid()
  or exists (select 1 from public.profiles p where p.user_id = auth.uid() and p.role = 'admin')
);

drop policy if exists leads_insert on public.leads;
create policy leads_insert on public.leads
for insert with check (
  (owner_id = auth.uid() or owner_id is null) -- trigger sets null->auth.uid()
  or exists (select 1 from public.profiles p where p.user_id = auth.uid() and p.role = 'admin')
);

drop policy if exists leads_update on public.leads;
create policy leads_update on public.leads
for update using (
  owner_id = auth.uid()
  or exists (select 1 from public.profiles p where p.user_id = auth.uid() and p.role = 'admin')
);

drop policy if exists leads_delete on public.leads;
create policy leads_delete on public.leads
for delete using (
  exists (select 1 from public.profiles p where p.user_id = auth.uid() and p.role = 'admin')
);

-- Activities policies
drop policy if exists activities_select on public.activities;
create policy activities_select on public.activities
for select using (
  exists (
    select 1 from public.leads l
    where l.id = activities.lead_id
      and (l.owner_id = auth.uid()
           or exists (select 1 from public.profiles p where p.user_id = auth.uid() and p.role = 'admin'))
  )
);

drop policy if exists activities_insert on public.activities;
create policy activities_insert on public.activities
for insert with check (
  exists (
    select 1 from public.leads l
    where l.id = lead_id
      and (l.owner_id = auth.uid()
           or exists (select 1 from public.profiles p where p.user_id = auth.uid() and p.role = 'admin'))
  )
);

drop policy if exists activities_update on public.activities;
create policy activities_update on public.activities
for update using (
  user_id = auth.uid()
  or exists (select 1 from public.profiles p where p.user_id = auth.uid() and p.role = 'admin')
);

drop policy if exists activities_delete on public.activities;
create policy activities_delete on public.activities
for delete using (
  exists (select 1 from public.profiles p where p.user_id = auth.uid() and p.role = 'admin')
);
