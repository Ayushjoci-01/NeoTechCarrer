-- =============================================================================
-- NeoTech Careers — Supabase Postgres Schema, RLS Policies & Seed Data
-- Safe to run in Supabase SQL Editor on a fresh project.
-- Follows Supabase security & Postgres best practices:
--   - RLS enabled on every table in public
--   - Security-definer trigger functions isolated in private `internal` schema
--   - Admin authorization checks `auth.jwt() -> 'app_metadata' ->> 'role'`
--     (never user-editable `user_metadata`)
--   - Role self-escalation blocked by trigger + backend validation
-- =============================================================================

-- 1. Extensions
create extension if not exists pgcrypto;

-- 2. Private schema for trigger functions (not exposed via Data API)
create schema if not exists internal;
revoke all on schema internal from public;
grant usage on schema internal to postgres, service_role;

-- 3. Utility trigger: keep `updated_at` fresh
create or replace function internal.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 4. Tables in `public`

-- 4a. User profiles (candidates & admins)
create table if not exists public.profiles (
  id                uuid primary key references auth.users (id) on delete cascade,
  email             text not null,
  full_name         text not null default '',
  avatar_url        text not null default '',
  role              text not null default 'candidate' check (role in ('candidate', 'admin')),
  headline          text not null default '',
  phone             text not null default '',
  location          text not null default '',
  experience_years  integer not null default 0 check (experience_years >= 0 and experience_years <= 60),
  experience_level  text not null default 'mid' check (experience_level in ('intern', 'entry', 'mid', 'senior', 'lead')),
  skills            text[] not null default '{}',
  bio               text not null default '',
  resume_url        text not null default '',
  portfolio_url     text not null default '',
  linkedin_url      text not null default '',
  github_url        text not null default '',
  profile_completed boolean not null default false,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index if not exists idx_profiles_role on public.profiles (role);
create index if not exists idx_profiles_skills_gin on public.profiles using gin (skills);

-- 4b. Jobs created by admins
create table if not exists public.jobs (
  id                uuid primary key default gen_random_uuid(),
  title             text not null,
  company           text not null,
  location          text not null default 'Remote',
  work_mode         text not null default 'Remote' check (work_mode in ('Remote', 'Hybrid', 'On-site')),
  job_type          text not null default 'Full-time' check (job_type in ('Full-time', 'Part-time', 'Contract', 'Internship')),
  experience_level  text not null default 'mid' check (experience_level in ('intern', 'entry', 'mid', 'senior', 'lead')),
  salary_min        integer check (salary_min is null or salary_min >= 0),
  salary_max        integer check (salary_max is null or salary_max >= 0),
  currency          text not null default 'USD',
  summary           text not null default '',
  description       text not null,
  requirements      text[] not null default '{}',
  skills            text[] not null default '{}',
  accent_color      text not null default 'violet' check (accent_color in ('violet', 'cyan', 'magenta', 'blue')),
  status            text not null default 'active' check (status in ('active', 'paused', 'closed')),
  created_by        uuid references public.profiles (id) on delete set null,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  constraint chk_salary_range check (salary_min is null or salary_max is null or salary_max >= salary_min)
);

create index if not exists idx_jobs_active_created_at
  on public.jobs (created_at desc)
  where status = 'active';
create index if not exists idx_jobs_created_by on public.jobs (created_by);
create index if not exists idx_jobs_skills_gin on public.jobs using gin (skills);

-- 4c. Swipes (left = pass/skip, right = like & apply)
create table if not exists public.swipes (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  job_id      uuid not null references public.jobs (id) on delete cascade,
  direction   text not null check (direction in ('left', 'right')),
  created_at  timestamptz not null default now(),
  constraint uq_swipes_user_job unique (user_id, job_id)
);

create index if not exists idx_swipes_user_created on public.swipes (user_id, created_at desc);
create index if not exists idx_swipes_job_id on public.swipes (job_id);

-- 4d. Job applications (auto-created when a candidate swipes right)
create table if not exists public.applications (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  job_id      uuid not null references public.jobs (id) on delete cascade,
  status      text not null default 'applied' check (status in ('applied', 'shortlisted', 'interview', 'hired', 'rejected')),
  match_score integer not null default 0 check (match_score >= 0 and match_score <= 100),
  note        text not null default '',
  applied_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint uq_applications_user_job unique (user_id, job_id)
);

create index if not exists idx_applications_user_applied on public.applications (user_id, applied_at desc);
create index if not exists idx_applications_job_status on public.applications (job_id, status);

-- 5. Helper triggers inside `internal` schema

-- 5a. Auto-create profile row when a new Auth user signs up (Google / Email)
create or replace function internal.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_role text;
begin
  v_role := case
    when coalesce(new.raw_app_meta_data ->> 'role', '') = 'admin' then 'admin'
    else 'candidate'
  end;

  insert into public.profiles (id, email, full_name, avatar_url, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture', ''),
    v_role
  )
  on conflict (id) do update
    set email = excluded.email,
        avatar_url = case
          when public.profiles.avatar_url = '' then excluded.avatar_url
          else public.profiles.avatar_url
        end;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function internal.handle_new_user();

-- 5b. Prevent non-service-role users from escalating their own role via Data API
create or replace function internal.prevent_role_escalation()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if current_setting('role', true) = 'authenticated'
     and new.role is distinct from old.role then
    raise exception 'Changing role is not allowed.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function internal.set_updated_at();

drop trigger if exists trg_profiles_no_role_escalation on public.profiles;
create trigger trg_profiles_no_role_escalation
  before update on public.profiles
  for each row execute function internal.prevent_role_escalation();

drop trigger if exists trg_jobs_updated_at on public.jobs;
create trigger trg_jobs_updated_at
  before update on public.jobs
  for each row execute function internal.set_updated_at();

drop trigger if exists trg_applications_updated_at on public.applications;
create trigger trg_applications_updated_at
  before update on public.applications
  for each row execute function internal.set_updated_at();

-- 6. Explicit Data API grants (alongside RLS)
grant usage on schema public to anon, authenticated;

grant select on public.jobs to anon;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.jobs to authenticated;
grant select, insert, delete on public.swipes to authenticated;
grant select, insert, update, delete on public.applications to authenticated;

-- 7. Enable Row Level Security on every exposed table
alter table public.profiles enable row level security;
alter table public.jobs enable row level security;
alter table public.swipes enable row level security;
alter table public.applications enable row level security;

-- Helper expression used inline in policies:
--   coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin'
-- Using app_metadata prevents spoofing via user-editable user_metadata.

-- 7a. Profiles policies
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  to authenticated
  using (
    (select auth.uid()) = id
    or coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'role'), '') = 'admin'
  );

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id and role = 'candidate');

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- 7b. Jobs policies
drop policy if exists "jobs_select_active_or_admin" on public.jobs;
create policy "jobs_select_active_or_admin"
  on public.jobs for select
  to anon, authenticated
  using (
    status = 'active'
    or coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'role'), '') = 'admin'
  );

drop policy if exists "jobs_admin_insert" on public.jobs;
create policy "jobs_admin_insert"
  on public.jobs for insert
  to authenticated
  with check (coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'role'), '') = 'admin');

drop policy if exists "jobs_admin_update" on public.jobs;
create policy "jobs_admin_update"
  on public.jobs for update
  to authenticated
  using (coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'role'), '') = 'admin')
  with check (coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'role'), '') = 'admin');

drop policy if exists "jobs_admin_delete" on public.jobs;
create policy "jobs_admin_delete"
  on public.jobs for delete
  to authenticated
  using (coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'role'), '') = 'admin');

-- 7c. Swipes policies
drop policy if exists "swipes_select_own_or_admin" on public.swipes;
create policy "swipes_select_own_or_admin"
  on public.swipes for select
  to authenticated
  using (
    (select auth.uid()) = user_id
    or coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'role'), '') = 'admin'
  );

drop policy if exists "swipes_insert_own" on public.swipes;
create policy "swipes_insert_own"
  on public.swipes for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "swipes_delete_own" on public.swipes;
create policy "swipes_delete_own"
  on public.swipes for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 7d. Applications policies
drop policy if exists "applications_select_own_or_admin" on public.applications;
create policy "applications_select_own_or_admin"
  on public.applications for select
  to authenticated
  using (
    (select auth.uid()) = user_id
    or coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'role'), '') = 'admin'
  );

drop policy if exists "applications_insert_own" on public.applications;
create policy "applications_insert_own"
  on public.applications for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "applications_admin_update" on public.applications;
create policy "applications_admin_update"
  on public.applications for update
  to authenticated
  using (coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'role'), '') = 'admin')
  with check (coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'role'), '') = 'admin');

drop policy if exists "applications_delete_own_or_admin" on public.applications;
create policy "applications_delete_own_or_admin"
  on public.applications for delete
  to authenticated
  using (
    (select auth.uid()) = user_id
    or coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'role'), '') = 'admin'
  );

-- 8. Storage bucket for resumes (private bucket with scoped INSERT/SELECT/UPDATE)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'resumes',
  'resumes',
  false,
  5242880, -- 5 MB
  array['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
)
on conflict (id) do nothing;

drop policy if exists "resumes_select_own_or_admin" on storage.objects;
create policy "resumes_select_own_or_admin"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'resumes'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'role'), '') = 'admin'
    )
  );

drop policy if exists "resumes_insert_own" on storage.objects;
create policy "resumes_insert_own"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'resumes'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "resumes_update_own" on storage.objects;
create policy "resumes_update_own"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'resumes'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'resumes'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "resumes_delete_own" on storage.objects;
create policy "resumes_delete_own"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'resumes'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- 9. Starter seed jobs (generic fictional startups — no real company names)
insert into public.jobs (
  title, company, location, work_mode, job_type, experience_level,
  salary_min, salary_max, currency, summary, description, requirements, skills, accent_color, status
)
select * from (
  values
    (
      'Senior Frontend Engineer',
      'Nebula Labs',
      'Bengaluru, India',
      'Hybrid',
      'Full-time',
      'senior',
      2800000, 4200000, 'INR',
      'Build high-craft React interfaces and real-time collaborative workspaces for next-gen developer tools.',
      E'Join Nebula Labs to architect sleek, sub-second React applications used by engineering teams worldwide.\n\nYou will own core UI systems, smooth gesture interactions, accessibility, and performance profiling while partnering closely with product designers and backend engineers.\n\nWhat you will build:\n• High-frequency interactive dashboards and keyboard-first workflows\n• Reusable accessible design system primitives\n• Streaming AI-assisted workspace experiences',
      array['4+ years with React, TypeScript & modern CSS', 'Strong grasp of rendering performance & accessibility', 'Experience shipping production design systems'],
      array['React', 'TypeScript', 'CSS', 'Vite', 'REST API', 'Accessibility'],
      'violet', 'active'
    ),
    (
      'Node.js Backend Engineer',
      'PulseGrid Systems',
      'Remote',
      'Remote',
      'Full-time',
      'mid',
      2000000, 3200000, 'INR',
      'Design resilient Node.js APIs, event pipelines, and Postgres schemas powering real-time hiring workflows.',
      E'PulseGrid Systems is looking for a backend engineer who loves clean SQL, predictable latency, and secure API design.\n\nYou will work directly on our Node.js & Supabase Postgres platform — building matching endpoints, webhook handlers, background jobs, and observability tooling.',
      array['2+ years building production APIs with Node.js / Express', 'Strong PostgreSQL, indexing, and RLS fundamentals', 'Experience with JWT authentication & REST best practices'],
      array['Node.js', 'Express', 'PostgreSQL', 'Supabase', 'SQL', 'REST API'],
      'cyan', 'active'
    ),
    (
      'Full-Stack AI Product Engineer',
      'Aether AI Studio',
      'Mumbai, India',
      'Hybrid',
      'Full-time',
      'mid',
      2400000, 3800000, 'INR',
      'Ship end-to-end AI talent discovery features spanning React, Node.js, and semantic matching pipelines.',
      E'At Aether AI Studio you will move fast from idea to deployed product. We pair modern React frontends with Node.js microservices and vector search to match talent with high-growth teams.\n\nIdeal for builders who enjoy owning UX polish alongside clean backend architecture.',
      array['Strong full-stack fluency in React & Node.js', 'Familiarity with Postgres and LLM/embedding APIs', 'Product mindset with strong communication skills'],
      array['React', 'Node.js', 'JavaScript', 'PostgreSQL', 'AI', 'Supabase'],
      'magenta', 'active'
    ),
    (
      'Product Designer (UI/UX)',
      'Vertex Cloud',
      'Remote',
      'Remote',
      'Full-time',
      'mid',
      1800000, 2900000, 'INR',
      'Craft dark-mode glassmorphic SaaS flows, mobile swipe gestures, and cohesive visual systems.',
      E'Shape how thousands of candidates discover their dream roles. You will lead interaction design across web and mobile — from rapid Figma prototypes to motion specs and developer handoff.\n\nWe care deeply about typography, spatial clarity, micro-interactions, and accessible contrast.',
      array['3+ years designing consumer or SaaS products', 'Mastery of Figma, component tokens & prototyping', 'Eye for motion, spacing & modern dark UI'],
      array['Figma', 'UI/UX', 'Design Systems', 'Prototyping', 'Motion'],
      'blue', 'active'
    ),
    (
      'Junior React Developer',
      'Orbit Career Tech',
      'Hyderabad, India',
      'On-site',
      'Full-time',
      'entry',
      800000, 1400000, 'INR',
      'Grow quickly building responsive mobile-first web experiences alongside senior mentors.',
      E'Kickstart your engineering career at Orbit Career Tech! You will collaborate in tight weekly sprints, build reusable React components, integrate REST APIs, and learn production testing and CI/CD workflows from experienced engineers.',
      array['Solid fundamentals in HTML, CSS, JavaScript & React', 'Familiarity with Git and REST API integration', 'Curiosity and willingness to ship & learn fast'],
      array['HTML', 'CSS', 'JavaScript', 'React', 'Git'],
      'cyan', 'active'
    ),
    (
      'Cloud & DevOps Intern',
      'Stratos Compute',
      'Remote',
      'Remote',
      'Internship',
      'intern',
      350000, 500000, 'INR',
      'Automate deployments, container workflows, and uptime monitoring for modern SaaS apps.',
      E'A 6-month paid internship with strong full-time conversion potential. You will help maintain CI/CD pipelines, Docker containers, observability dashboards, and automated database backup checks.',
      array['Basic Linux, Git & Docker knowledge', 'Interest in CI/CD and cloud infrastructure', 'Currently pursuing or recently completed a CS/IT degree'],
      array['Docker', 'Linux', 'Git', 'CI/CD', 'Node.js'],
      'violet', 'active'
    )
) as seed(
  title, company, location, work_mode, job_type, experience_level,
  salary_min, salary_max, currency, summary, description, requirements, skills, accent_color, status
)
where not exists (select 1 from public.jobs limit 1);
