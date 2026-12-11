-- 004_accreditation_unknown.sql
-- Allow "unknown" accreditation: imported catalogue data (e.g. from the
-- JAMB brochure) has not been verified against NUC/NBTE accreditation lists.

alter table public.courses drop constraint if exists courses_accreditation_status_check;

alter table public.courses
  add constraint courses_accreditation_status_check
  check (accreditation_status in ('full', 'interim', 'denied', 'unknown'));

alter table public.courses alter column accreditation_status set default 'unknown';
