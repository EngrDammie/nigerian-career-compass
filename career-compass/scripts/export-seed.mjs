// Exports the app's seed data (universities + courses) to JSON and SQL
// for Supabase. Usage: npm run seed:export
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const SESSION = '2026/2027'
const VERIFIED = '2026-12-09'

/**
 * Load a plain-data TS module from src/ by stripping its type syntax.
 * Only handles simple `export const NAME: Type = ...` data files.
 */
function loadTs(relPath, exportName) {
  let code = readFileSync(join(root, relPath), 'utf8')

  // Drop import lines and type-only declarations
  code = code.replace(/^import .*$/gm, '')
  code = code.replace(/(?:export )?interface \w+ \{[\s\S]*?\n\}/g, '')

  // Drop type aliases, including multi-line unions whose lines start with "|"
  const kept = []
  let inTypeAlias = false
  for (const line of code.split('\n')) {
    if (/^(?:export )?type \w+/.test(line)) {
      inTypeAlias = true
      continue
    }
    if (inTypeAlias) {
      if (/^\s*\|/.test(line)) continue
      inTypeAlias = false
    }
    kept.push(line)
  }
  code = kept.join('\n')

  // export const NAME: Type = ...  ->  const NAME = ...
  code = code.replace(/export const (\w+)(?:: [^=]+)? =/g, 'const $1 =')

  code += `\nmodule.exports = { ${exportName} }`
  const module = { exports: {} }
  new Function('module', 'exports', code)(module, module.exports)
  return module.exports[exportName]
}

const universities = loadTs('src/data/universities.ts', 'UNIVERSITIES')
const courses = loadTs('src/data/mock-courses.ts', 'MOCK_COURSES')

// ---- Brochure sources (data/sources/*.json) --------------------------
// Extra catalogue data extracted from official sources (e.g. the JAMB
// brochure). Files ending in .example.json are skipped. Entries here
// override bundled data with the same id.

const TRACKS = ['science', 'commercial', 'arts']

function validateBrochure(data, file) {
  const errors = []
  if (!data.session) errors.push('missing "session"')
  const instIds = new Set()
  for (const inst of data.institutions ?? []) {
    if (!inst.id) errors.push('institution without id')
    if (instIds.has(inst.id)) errors.push(`duplicate institution id ${inst.id}`)
    instIds.add(inst.id)
    if (!inst.name) errors.push(`${inst.id}: missing name`)
    if (!inst.state) errors.push(`${inst.id}: missing state`)
    for (const p of inst.programmes ?? []) {
      const where = `${inst.id}/${p.id ?? '(no id)'}`
      if (!p.id || !p.name) errors.push(`${where}: missing id or name`)
      if (!TRACKS.includes(p.track)) errors.push(`${where}: track must be one of ${TRACKS.join('/')}`)
      if (!Array.isArray(p.utmeSubjects) || p.utmeSubjects.length === 0) errors.push(`${where}: utmeSubjects required`)
      if (!(p.durationYears >= 2 && p.durationYears <= 7)) errors.push(`${where}: durationYears must be 2-7`)
      if (p.cutoffMerit != null && (p.cutoffMerit < 0 || p.cutoffMerit > 400)) errors.push(`${where}: cutoffMerit must be 0-400 or null`)
      for (const r of p.olevelRequirements ?? []) {
        if (!r.subject) errors.push(`${where}: olevel requirement without subject`)
        if (!(r.minGrade >= 1 && r.minGrade <= 9)) errors.push(`${where}: minGrade for ${r.subject} must be 1-9`)
      }
    }
  }
  if (errors.length > 0) {
    console.error(`✗ Invalid brochure source: ${file}`)
    for (const e of errors) console.error(`  - ${e}`)
    process.exit(1)
  }
}

function loadBrochureSources() {
  const dir = join(root, 'data/sources')
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .filter((f) => f.endsWith('.json') && !f.endsWith('.example.json'))
    .sort()
    .map((file) => {
      const data = JSON.parse(readFileSync(join(dir, file), 'utf8'))
      validateBrochure(data, file)
      return { file, data }
    })
}

const brochureSources = loadBrochureSources()

// Merge institutions (brochure entries override bundled ones by id).
const mergedInstitutions = new Map(universities.map((u) => [u.id, u]))
for (const { data } of brochureSources) {
  for (const inst of data.institutions) {
    const { programmes: _programmes, ...institution } = inst
    mergedInstitutions.set(inst.id, { ...mergedInstitutions.get(inst.id), ...institution })
  }
}

// Merge courses (brochure programmes override bundled ones by id).
const mergedCourses = new Map(courses.map((c) => [c.id, c]))
for (const { data } of brochureSources) {
  for (const inst of data.institutions) {
    for (const p of inst.programmes ?? []) {
      mergedCourses.set(p.id, {
        id: p.id,
        universityId: inst.id,
        name: p.name,
        faculty: p.faculty ?? 'General',
        track: p.track,
        durationYears: p.durationYears,
        utmeSubjects: p.utmeSubjects,
        olevelRequirements: p.olevelRequirements ?? [],
        cutoffHistory:
          p.cutoffMerit != null
            ? [{ year: data.session.split('/')[0], merit: p.cutoffMerit, source: data.source }]
            : [],
        predictedCutoff: {
          merit: p.cutoffMerit ?? null,
          confidence: p.cutoffMerit != null ? 0.6 : 0,
          predictionDate: new Date().toISOString().slice(0, 10),
          modelVersion: 'source',
        },
        postUtmeType: p.postUtmeType ?? 'screening',
        postUtmeWeight: p.postUtmeWeight ?? 0.4,
        catchmentStates: inst.catchmentStates ?? [],
        isELDS: false,
        careerPaths: [],
        relatedCourseIds: [],
        accreditationStatus: 'unknown',
        sourceLabel: data.source,
      })
    }
  }
}

const allInstitutions = [...mergedInstitutions.values()]
const allCourses = [...mergedCourses.values()]

// ---- SQL helpers ---------------------------------------------------
const q = (value) => `'${String(value).replace(/'/g, "''")}'`
const textArray = (values) =>
  values.length === 0 ? `'{}'::text[]` : `array[${values.map(q).join(', ')}]::text[]`
const jsonb = (value) => `${q(JSON.stringify(value))}::jsonb`

// ---- Universities ---------------------------------------------------
const universityValues = allInstitutions
  .map(
    (u) =>
      `  (${q(u.id)}, ${q(u.name)}, ${q(u.type)}, ${q(u.category ?? 'university')}, ${q(u.state)}, ${textArray(u.catchmentStates)})`
  )
  .join(',\n')

const universitiesSql = `
insert into public.universities (id, name, type, category, state, catchment_states) values
${universityValues}
on conflict (id) do update set
  name = excluded.name,
  type = excluded.type,
  category = excluded.category,
  state = excluded.state,
  catchment_states = excluded.catchment_states,
  updated_at = now();
`.trim()

// ---- Courses ---------------------------------------------------------
const courseColumns = [
  'id', 'university_id', 'name', 'faculty', 'track', 'duration_years',
  'utme_subjects', 'olevel_requirements', 'cutoff_history', 'predicted_cutoff',
  'post_utme_type', 'post_utme_weight', 'catchment_states', 'is_elds',
  'career_paths', 'related_course_ids', 'accreditation_status', 'session',
  'last_verified', 'source',
]

const courseRow = (c) =>
  `  (${[
    q(c.id),
    q(c.universityId),
    q(c.name),
    q(c.faculty),
    q(c.track),
    c.durationYears,
    textArray(c.utmeSubjects),
    jsonb(c.olevelRequirements),
    jsonb(c.cutoffHistory),
    jsonb(c.predictedCutoff),
    q(c.postUtmeType),
    c.postUtmeWeight,
    textArray(c.catchmentStates),
    c.isELDS,
    jsonb(c.careerPaths),
    textArray(c.relatedCourseIds),
    q(c.accreditationStatus),
    q(SESSION),
    q(VERIFIED),
    q(c.sourceLabel ?? 'seed:mock-data'),
  ].join(', ')})`

const coursesSql = `
insert into public.courses (${courseColumns.join(', ')}) values
${allCourses.map(courseRow).join(',\n')}
on conflict (id) do update set
${courseColumns
  .slice(1)
  .map((col) => `  ${col} = excluded.${col}`)
  .join(',\n')},
  updated_at = now();
`.trim()

// ---- Write outputs ----------------------------------------------------
mkdirSync(join(root, 'supabase/seed'), { recursive: true })
writeFileSync(join(root, 'supabase/seed/universities.json'), JSON.stringify(allInstitutions, null, 2) + '\n')
writeFileSync(join(root, 'supabase/seed/courses.json'), JSON.stringify(allCourses, null, 2) + '\n')
writeFileSync(
  join(root, 'supabase/seed.sql'),
  `-- Generated by scripts/export-seed.mjs — do not edit by hand.\n-- Run after the migrations, e.g. in the Supabase SQL editor.\n\n${universitiesSql}\n\n${coursesSql}\n`
)

console.log(
  `Exported ${allInstitutions.length} institutions and ${allCourses.length} courses to supabase/seed.sql`
)
