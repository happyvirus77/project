create extension if not exists "pgcrypto";

create table if not exists public.project_members (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  email text not null,
  role text not null default 'member' check (role in ('owner', 'member', 'viewer')),
  created_at timestamptz not null default now(),
  unique(project_id, email)
);

create index if not exists project_members_project_id_idx
  on public.project_members(project_id);

alter table public.project_members enable row level security;

drop policy if exists "Dev read project members" on public.project_members;
drop policy if exists "Dev insert project members" on public.project_members;
drop policy if exists "Dev update project members" on public.project_members;
drop policy if exists "Dev delete project members" on public.project_members;

create policy "Dev read project members"
on public.project_members for select
to anon, authenticated
using (true);

create policy "Dev insert project members"
on public.project_members for insert
to anon, authenticated
with check (true);

create policy "Dev update project members"
on public.project_members for update
to anon, authenticated
using (true)
with check (true);

create policy "Dev delete project members"
on public.project_members for delete
to anon, authenticated
using (true);

notify pgrst, 'reload schema';
