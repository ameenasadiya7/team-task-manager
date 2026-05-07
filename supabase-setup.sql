create type "Role" as enum ('ADMIN', 'MEMBER');
create type "TaskStatus" as enum ('PENDING', 'IN_PROGRESS', 'COMPLETED');
create type "TaskPriority" as enum ('LOW', 'MEDIUM', 'HIGH');

create table if not exists public.users (
  id text primary key,
  "supabaseUserId" text not null unique,
  email text not null unique,
  name text,
  role "Role" not null default 'MEMBER',
  "createdAt" timestamp(3) not null default current_timestamp,
  "updatedAt" timestamp(3) not null default current_timestamp
);

create table if not exists public.projects (
  id text primary key,
  name text not null,
  description text,
  "ownerId" text not null references public.users(id) on delete cascade,
  "createdAt" timestamp(3) not null default current_timestamp,
  "updatedAt" timestamp(3) not null default current_timestamp
);

create table if not exists public.tasks (
  id text primary key,
  title text not null,
  description text,
  status "TaskStatus" not null default 'PENDING',
  priority "TaskPriority" not null default 'MEDIUM',
  "dueDate" timestamp(3),
  "assignedToId" text references public.users(id) on delete set null,
  "projectId" text not null references public.projects(id) on delete cascade,
  "createdById" text not null references public.users(id) on delete cascade,
  "createdAt" timestamp(3) not null default current_timestamp,
  "updatedAt" timestamp(3) not null default current_timestamp
);

create index if not exists tasks_assigned_to_id_idx on public.tasks("assignedToId");
create index if not exists tasks_project_id_idx on public.tasks("projectId");
create index if not exists tasks_status_idx on public.tasks(status);
