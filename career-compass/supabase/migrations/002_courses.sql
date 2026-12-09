-- 002_courses.sql
-- Courses offered by universities, with admission requirements and cut-offs.

create table if not exists public.courses (
  id text primary key,                              -- e.g. 'MED-SUR-UNILAG'
  university_id text not null references public.universities(id) on delete cascade,
  name text not null,
  faculty text not null,
  track text not null check (track in ('science', 'commercial', 'arts')),
  duration_years int not null check (duration_years between 2 and 7),
  utme_subjects text[] not null default '{}',
  olevel_requirements jsonb not null default '[]',
  cutoff_history jsonb not null default '[]',
  predicted_cutoff jsonb not null,
  post_utme_type text not null check (post_utme_type in ('cbt', 'screening', 'hybrid')),
  post_utme_weight numeric not null default 0.4 check (post_utme_weight between 0 and 1),
  catchment_states text[] not null default '{}',
  is_elds boolean not null default false,
  career_paths jsonb not null default '[]',
  related_course_ids text[] not null default '{}',
  accreditation_status text not null default 'full'
    check (accreditation_status in ('full', 'interim', 'denied')),
  session text not null,                            -- academic session, e.g. '2026/2027'
  last_verified date,
  source text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists courses_university_id_idx on public.courses (university_id);
create index if not exists courses_track_idx on public.courses (track);
create index if not exists courses_session_idx on public.courses (session);

comment on table public.courses is 'University courses with O''level/UTME requirements and cut-off history.';

-- Public read-only data
alter table public.courses enable row level security;

drop policy if exists "Courses are publicly readable" on public.courses;
create policy "Courses are publicly readable"
  on public.courses for select
  using (true);
