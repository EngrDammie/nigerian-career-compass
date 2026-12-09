-- 001_universities.sql
-- Universities and their catchment states.

create table if not exists public.universities (
  id text primary key,                      -- short code, e.g. 'UNILAG'
  name text not null,
  type text not null check (type in ('federal', 'state', 'private')),
  state text not null,
  catchment_states text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.universities is 'Nigerian tertiary institutions and their catchment states.';

-- Public read-only data
alter table public.universities enable row level security;

drop policy if exists "Universities are publicly readable" on public.universities;
create policy "Universities are publicly readable"
  on public.universities for select
  using (true);
