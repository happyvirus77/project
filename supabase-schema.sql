create extension if not exists "pgcrypto";

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text default '',
  status text not null default '계획중',
  progress integer not null default 0 check (progress >= 0 and progress <= 100),
  members integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.todos (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  description text default '',
  owner text default '',
  due_date date,
  priority text not null default '보통' check (priority in ('낮음', '보통', '높음', '긴급')),
  status text not null default 'todo' check (status in ('todo', 'inProgress', 'review', 'done')),
  order_index integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.todo_comments (
  id uuid primary key default gen_random_uuid(),
  todo_id uuid not null references public.todos(id) on delete cascade,
  author_name text not null default 'Guest',
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  todo_id uuid references public.todos(id) on delete set null,
  action text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.project_members (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  email text not null,
  role text not null default 'member' check (role in ('owner', 'member', 'viewer')),
  created_at timestamptz not null default now(),
  unique(project_id, email)
);

create index if not exists todos_project_id_idx on public.todos(project_id);
create index if not exists todos_project_status_order_idx
  on public.todos(project_id, status, order_index);
create index if not exists todo_comments_todo_id_created_at_idx
  on public.todo_comments(todo_id, created_at desc);
create index if not exists activity_logs_project_id_created_at_idx
  on public.activity_logs(project_id, created_at desc);
create index if not exists project_members_project_id_idx
  on public.project_members(project_id);

alter table public.projects enable row level security;
alter table public.todos enable row level security;
alter table public.todo_comments enable row level security;
alter table public.activity_logs enable row level security;
alter table public.project_members enable row level security;

drop policy if exists "Dev read projects" on public.projects;
drop policy if exists "Dev insert projects" on public.projects;
drop policy if exists "Dev update projects" on public.projects;
drop policy if exists "Dev delete projects" on public.projects;
drop policy if exists "Dev read todos" on public.todos;
drop policy if exists "Dev insert todos" on public.todos;
drop policy if exists "Dev update todos" on public.todos;
drop policy if exists "Dev delete todos" on public.todos;
drop policy if exists "Dev read comments" on public.todo_comments;
drop policy if exists "Dev insert comments" on public.todo_comments;
drop policy if exists "Dev read activity logs" on public.activity_logs;
drop policy if exists "Dev insert activity logs" on public.activity_logs;
drop policy if exists "Dev read project members" on public.project_members;
drop policy if exists "Dev insert project members" on public.project_members;
drop policy if exists "Dev update project members" on public.project_members;
drop policy if exists "Dev delete project members" on public.project_members;

create policy "Dev read projects"
on public.projects for select to anon, authenticated using (true);

create policy "Dev insert projects"
on public.projects for insert to anon, authenticated with check (true);

create policy "Dev update projects"
on public.projects for update to anon, authenticated using (true) with check (true);

create policy "Dev delete projects"
on public.projects for delete to anon, authenticated using (true);

create policy "Dev read todos"
on public.todos for select to anon, authenticated using (true);

create policy "Dev insert todos"
on public.todos for insert to anon, authenticated with check (true);

create policy "Dev update todos"
on public.todos for update to anon, authenticated using (true) with check (true);

create policy "Dev delete todos"
on public.todos for delete to anon, authenticated using (true);

create policy "Dev read comments"
on public.todo_comments for select to anon, authenticated using (true);

create policy "Dev insert comments"
on public.todo_comments for insert to anon, authenticated with check (true);

create policy "Dev read activity logs"
on public.activity_logs for select to anon, authenticated using (true);

create policy "Dev insert activity logs"
on public.activity_logs for insert to anon, authenticated with check (true);

create policy "Dev read project members"
on public.project_members for select to anon, authenticated using (true);

create policy "Dev insert project members"
on public.project_members for insert to anon, authenticated with check (true);

create policy "Dev update project members"
on public.project_members for update to anon, authenticated using (true) with check (true);

create policy "Dev delete project members"
on public.project_members for delete to anon, authenticated using (true);

do $$
begin
  alter publication supabase_realtime add table public.todos;
  alter publication supabase_realtime add table public.todo_comments;
  alter publication supabase_realtime add table public.activity_logs;
exception
  when duplicate_object then null;
end $$;

notify pgrst, 'reload schema';
