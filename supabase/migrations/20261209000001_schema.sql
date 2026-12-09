-- EWA Safety Club · Safety Club HQ · core schema
-- Run in the Supabase SQL editor (or `supabase db push`) in file-name order.

create extension if not exists pgcrypto;
create schema if not exists private;

-- ---------- enums ----------
create type public.club_role as enum ('super_admin','president','vice_president','committee_leader','member','viewer');
create type public.task_status as enum ('todo','doing','review','done');
create type public.priority as enum ('low','medium','high');
create type public.initiative_stage as enum ('idea','review','approved','planning','execution','evaluation','documented','published');
create type public.idea_status as enum ('submitted','under_review','approved','in_progress','implemented','archived');
create type public.contributor_role as enum ('owner','developer','implementer','contributor','supervisor');
create type public.achievement_status as enum ('draft','submitted','approved','published','rejected');
create type public.attendance_status as enum ('present','excused','absent');
create type public.visibility as enum ('public','members','leaders');

-- ---------- people ----------
create table public.committees (
  id bigint generated always as identity primary key,
  name_ar text not null,
  name_en text,
  description text,
  leader_id uuid,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name_ar text not null default '',
  full_name_en text,
  role public.club_role not null default 'member',
  committee_id bigint references public.committees(id) on delete set null,
  position text,
  skills text[] not null default '{}',
  responsibilities text,
  volunteer_hours numeric(7,1) not null default 0 check (volunteer_hours >= 0),
  public_consent boolean not null default false,   -- agreed to appear on the public site
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.committees add constraint committees_leader_fk foreign key (leader_id) references public.profiles(id) on delete set null;
create index profiles_committee_idx on public.profiles (committee_id);
create index committees_leader_idx on public.committees (leader_id);

-- ---------- announcements ----------
create table public.announcements (
  id bigint generated always as identity primary key,
  title text not null,
  body text,
  pinned boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);
create index announcements_created_by_idx on public.announcements (created_by);

-- ---------- initiatives (idea → review → approved → planning → execution → evaluation → documented → published) ----------
create table public.initiatives (
  id bigint generated always as identity primary key,
  title text not null,
  description text,
  stage public.initiative_stage not null default 'idea',
  owner_id uuid references public.profiles(id) on delete set null default auth.uid(),
  committee_id bigint references public.committees(id) on delete set null,
  starts_on date,
  ends_on date,
  beneficiaries integer check (beneficiaries >= 0),
  outcomes text,
  evaluation text,
  idea_id bigint,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index initiatives_owner_idx on public.initiatives (owner_id);
create index initiatives_committee_idx on public.initiatives (committee_id);
create index initiatives_stage_idx on public.initiatives (stage);

-- ---------- tasks ----------
create table public.tasks (
  id bigint generated always as identity primary key,
  title text not null,
  description text,
  status public.task_status not null default 'todo',
  priority public.priority not null default 'medium',
  due_on date,
  starts_on date,
  progress smallint not null default 0 check (progress between 0 and 100),
  assignee_id uuid references public.profiles(id) on delete set null,
  committee_id bigint references public.committees(id) on delete set null,
  initiative_id bigint references public.initiatives(id) on delete set null,
  decision_id bigint,
  created_by uuid references public.profiles(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index tasks_assignee_idx on public.tasks (assignee_id);
create index tasks_committee_idx on public.tasks (committee_id);
create index tasks_initiative_idx on public.tasks (initiative_id);
create index tasks_created_by_idx on public.tasks (created_by);
create index tasks_open_due_idx on public.tasks (due_on) where status <> 'done';

create table public.task_comments (
  id bigint generated always as identity primary key,
  task_id bigint not null references public.tasks(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null default auth.uid(),
  body text not null,
  attachment_url text,
  created_at timestamptz not null default now()
);
create index task_comments_task_idx on public.task_comments (task_id);
create index task_comments_author_idx on public.task_comments (author_id);

-- ---------- meetings ----------
create table public.meetings (
  id bigint generated always as identity primary key,
  title text not null,
  starts_at timestamptz not null,
  location text,
  agenda text,
  minutes text,
  visibility public.visibility not null default 'members' check (visibility <> 'public'),
  created_by uuid references public.profiles(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);
create index meetings_starts_idx on public.meetings (starts_at);
create index meetings_created_by_idx on public.meetings (created_by);

create table public.meeting_attendance (
  meeting_id bigint not null references public.meetings(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  status public.attendance_status not null default 'present',
  primary key (meeting_id, profile_id)
);
create index meeting_attendance_profile_idx on public.meeting_attendance (profile_id);

create table public.meeting_decisions (
  id bigint generated always as identity primary key,
  meeting_id bigint not null references public.meetings(id) on delete cascade,
  body text not null,
  owner_id uuid references public.profiles(id) on delete set null,
  due_on date,
  created_at timestamptz not null default now()
);
create index meeting_decisions_meeting_idx on public.meeting_decisions (meeting_id);
create index meeting_decisions_owner_idx on public.meeting_decisions (owner_id);
alter table public.tasks add constraint tasks_decision_fk foreign key (decision_id) references public.meeting_decisions(id) on delete set null;
create index tasks_decision_idx on public.tasks (decision_id);

-- ---------- IdeaVault ----------
create sequence public.idea_ref_seq;
create table public.ideas (
  id bigint generated always as identity primary key,
  ref_no text not null unique,               -- e.g. EWA-SC-2026-0001, assigned by trigger
  owner_id uuid not null references public.profiles(id) on delete restrict default auth.uid(),
  owner_name text not null,                  -- snapshot of the owner's name at submission
  title text not null,
  problem text not null,
  description text not null,
  attachments jsonb not null default '[]',   -- [{name,url}]
  status public.idea_status not null default 'submitted',
  submitted_at timestamptz not null default now(),
  implemented_on date,
  outcomes text,
  public_credit_consent boolean not null default false,
  original jsonb not null,                   -- frozen copy of the first submission, never changes
  current_version integer not null default 1,
  verify_token uuid not null default gen_random_uuid() unique,  -- used in the certificate QR
  updated_at timestamptz not null default now()
);
create index ideas_owner_idx on public.ideas (owner_id);
create index ideas_status_idx on public.ideas (status);
alter table public.initiatives add constraint initiatives_idea_fk foreign key (idea_id) references public.ideas(id) on delete set null;
create index initiatives_idea_idx on public.initiatives (idea_id);

create table public.idea_contributors (
  idea_id bigint not null references public.ideas(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  role public.contributor_role not null,
  added_by uuid references public.profiles(id) on delete set null default auth.uid(),
  added_at timestamptz not null default now(),
  primary key (idea_id, profile_id, role)
);
create index idea_contributors_profile_idx on public.idea_contributors (profile_id);
create index idea_contributors_added_by_idx on public.idea_contributors (added_by);

create table public.idea_versions (
  id bigint generated always as identity primary key,
  idea_id bigint not null references public.ideas(id) on delete cascade,
  version integer not null,
  snapshot jsonb not null,
  edited_by uuid references public.profiles(id) on delete set null,
  edited_at timestamptz not null default now(),
  unique (idea_id, version)
);
create index idea_versions_edited_by_idx on public.idea_versions (edited_by);

create table public.idea_owner_changes (
  id bigint generated always as identity primary key,
  idea_id bigint not null references public.ideas(id) on delete cascade,
  old_owner_id uuid references public.profiles(id) on delete set null,
  new_owner_id uuid references public.profiles(id) on delete set null,
  reason text not null check (length(reason) >= 10),
  approved_by uuid references public.profiles(id) on delete set null,
  changed_at timestamptz not null default now()
);
create index idea_owner_changes_idea_idx on public.idea_owner_changes (idea_id);
create index idea_owner_changes_old_idx on public.idea_owner_changes (old_owner_id);
create index idea_owner_changes_new_idx on public.idea_owner_changes (new_owner_id);
create index idea_owner_changes_approved_idx on public.idea_owner_changes (approved_by);

-- ---------- achievements (internal record → approval → public site) ----------
create table public.achievements (
  id bigint generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  achieved_on date not null,
  icon text not null default 'clip',
  color text not null default '#FFD000' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  title_ar text not null, title_en text,
  category_ar text, category_en text,
  summary_ar text, summary_en text,
  problem_ar text, problem_en text,
  idea_ar text, idea_en text,
  execution_ar text, execution_en text,
  results_ar text, results_en text,
  owners_display text,                       -- names as they should appear publicly
  team jsonb not null default '[]',          -- [{name, role}] of people who consented
  links jsonb not null default '[]',         -- [{label, url}]
  idea_id bigint references public.ideas(id) on delete set null,
  initiative_id bigint references public.initiatives(id) on delete set null,
  consent_confirmed boolean not null default false,  -- every named person agreed to be shown
  status public.achievement_status not null default 'draft',
  submitted_by uuid references public.profiles(id) on delete set null default auth.uid(),
  approved_by uuid references public.profiles(id) on delete set null,
  approved_at timestamptz,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index achievements_status_idx on public.achievements (status);
create index achievements_published_idx on public.achievements (achieved_on) where status = 'published';
create index achievements_submitted_by_idx on public.achievements (submitted_by);
create index achievements_approved_by_idx on public.achievements (approved_by);
create index achievements_idea_idx on public.achievements (idea_id);
create index achievements_initiative_idx on public.achievements (initiative_id);

-- ---------- digital library ----------
create table public.documents (
  id bigint generated always as identity primary key,
  title text not null,
  category text not null,      -- policies, forms, presentations, reports, designs, identity, training, archive
  url text not null,
  description text,
  visibility public.visibility not null default 'members',
  uploaded_by uuid references public.profiles(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  search tsvector generated always as (to_tsvector('simple', coalesce(title,'') || ' ' || coalesce(description,'') || ' ' || category)) stored
);
create index documents_search_idx on public.documents using gin (search);
create index documents_uploaded_by_idx on public.documents (uploaded_by);

-- ---------- public events calendar ----------
create table public.events (
  id bigint generated always as identity primary key,
  title_ar text not null, title_en text,
  starts_at timestamptz not null,
  location text,
  is_public boolean not null default false,
  approved_by uuid references public.profiles(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);
create index events_public_idx on public.events (starts_at) where is_public;
create index events_created_by_idx on public.events (created_by);
create index events_approved_by_idx on public.events (approved_by);

-- ---------- assistant knowledge base (RAG source, permission-aware) ----------
create table public.kb_chunks (
  id bigint generated always as identity primary key,
  source text not null,
  content text not null,
  visibility public.visibility not null default 'public',
  approved boolean not null default false,
  created_at timestamptz not null default now(),
  search tsvector generated always as (to_tsvector('simple', content)) stored
);
create index kb_chunks_search_idx on public.kb_chunks using gin (search);

-- ---------- audit log ----------
create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid,
  action text not null,
  table_name text not null,
  row_id text,
  details jsonb,
  at timestamptz not null default now()
);
create index audit_log_at_idx on public.audit_log (at desc);
create index audit_log_actor_idx on public.audit_log (actor_id);
