-- 003_institution_categories.sql
-- Generalise institutions beyond universities: polytechnics, colleges of
-- education and other tertiary providers can live in the same table.

alter table public.universities
  add column if not exists category text not null default 'university'
  check (category in (
    'university',
    'polytechnic',
    'college-of-education',
    'college-of-agriculture',
    'college-of-health',
    'college-of-nursing',
    'specialised'
  ));

comment on column public.universities.category is
  'Institution category. Defaults to university; NBTE/NCCE institutions use the other values.';
