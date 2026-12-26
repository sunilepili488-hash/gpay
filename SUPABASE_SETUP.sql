-- Pay demo app: shared cloud state for all visitors/devices.
-- Run this once in Supabase Dashboard -> SQL Editor.
-- IMPORTANT: This policy intentionally makes the demo state readable/writable
-- by anyone holding the public publishable key. Do not use for real payments,
-- private user records, or production financial data. Add Supabase Auth + per-user
-- ownership/RLS before using this for real users.

create table if not exists public.app_state (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.app_state enable row level security;

drop policy if exists "Public can read shared demo state" on public.app_state;
create policy "Public can read shared demo state"
  on public.app_state for select
  to anon, authenticated
  using (id = 'main');

drop policy if exists "Public can create shared demo state" on public.app_state;
create policy "Public can create shared demo state"
  on public.app_state for insert
  to anon, authenticated
  with check (id = 'main');

drop policy if exists "Public can update shared demo state" on public.app_state;
create policy "Public can update shared demo state"
  on public.app_state for update
  to anon, authenticated
  using (id = 'main')
  with check (id = 'main');

-- Enable Postgres Changes so clients receive updates immediately.
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'app_state'
  ) then
    alter publication supabase_realtime add table public.app_state;
  end if;
end $$;




-- Dedicated table for globally shared app customization.
-- A separate table name avoids collisions with any existing app_settings table.
create table if not exists public.app_customization_sync (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.app_customization_sync enable row level security;

drop policy if exists "Public can read shared app customization" on public.app_customization_sync;
create policy "Public can read shared app customization"
  on public.app_customization_sync for select
  to anon, authenticated
  using (id = 'main');

drop policy if exists "Public can create shared app customization" on public.app_customization_sync;
create policy "Public can create shared app customization"
  on public.app_customization_sync for insert
  to anon, authenticated
  with check (id = 'main');

drop policy if exists "Public can update shared app customization" on public.app_customization_sync;
create policy "Public can update shared app customization"
  on public.app_customization_sync for update
  to anon, authenticated
  using (id = 'main')
  with check (id = 'main');

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'app_customization_sync'
  ) then
    alter publication supabase_realtime add table public.app_customization_sync;
  end if;
end $$;
