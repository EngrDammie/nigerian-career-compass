// Converts raw IBASS institution detail rows (from ibass-details.mjs) into
// the brochure JSON format consumed by export-seed.mjs.
//
// Usage: node scripts/parse-ibass.mjs
//   in : data/raw/ibass/details/*.json
//   out: data/sources/jamb-brochure-2026.json
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const DETAILS_DIR = join(root, 'data/raw/ibass/details')
const LISTING_PAGE = join(root, 'data/raw/ibass/pages/brochure-by-institution.html')
const INSTITUTIONS_JSON = join(root, 'data/raw/ibass/institutions.json')
const OUT_PATH = join(root, 'data/sources/jamb-brochure-2026.json')

const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
  'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT', 'Gombe',
  'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara',
  'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau',
  'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara',
]

// Canonical WAEC subject names and the spellings the brochure uses.
const SUBJECT_ALIASES = [
  ['English', /english language|english\b/i],
  ['Mathematics', /mathematics|maths\b/i],
  ['Physics', /physics/i],
  ['Chemistry', /chemistry/i],
  ['Biology', /biology/i],
  ['Agricultural Science', /agricultural science|agric\b/i],
  ['Economics', /economics/i],
  ['Commerce', /commerce/i],
  ['Financial Accounting', /principles of accounts|financial accounting|accounting/i],
  ['Government', /government/i],
  ['Geography', /geography/i],
  ['History', /history/i],
  ['Literature in English', /literature in english/i],
  ['CRK', /crs\b|crk\b|christian religious/i],
  ['IRK', /irs\b|irk\b|islamic religious/i],
  ['Further Mathematics', /further mathematics/i],
  ['Technical Drawing', /technical drawing/i],
  ['Fine Art', /fine art/i],
  ['Health Science', /health science/i],
  ['Basic Electricity', /basic electricity/i],
  ['Typewriting', /typewriting/i],
  ['Computer Studies', /computer studies/i],
]

const subjectsIn = (text) => {
  const found = []
  for (const [name, re] of SUBJECT_ALIASES) {
    if (re.test(text) && !found.includes(name)) found.push(name)
  }
  return found
}

const titleCase = (value) =>
  value
    .toLowerCase()
    .split(/\s+/)
    .map((w) => (w.length > 2 ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ')

/** "YABA COLLEGE OF TECHNOLOGY, LAGOS, LAGOS STATE" -> id/name/state/... */
function institutionFromSchool(id, school) {
  const name = titleCase(school.replace(/\s+/g, ' ').trim())
  const state = NIGERIAN_STATES.find((s) => {
    const re = s === 'FCT' ? /FCT\b|ABUJA\b/i : new RegExp(`\\b${s}\\s+STATE\\b`, 'i')
    return re.test(school)
  }) ?? 'Unknown'

  const upper = school.toUpperCase()
  const category = /POLYTECHNIC/.test(upper)
    ? 'polytechnic'
    : /COLLEGE OF EDUCATION|COLLEGE OF EDU/.test(upper)
    ? 'college-of-education'
    : /COLLEGE OF AGRIC/.test(upper)
    ? 'college-of-agriculture'
    : /COLLEGE OF HEALTH|HEALTH SCIENCES/.test(upper)
    ? 'college-of-health'
    : /COLLEGE OF NURSING|NURSING/.test(upper)
    ? 'college-of-nursing'
    : /COLLEGE/.test(upper)
    ? 'specialised'
    : 'university'

  const type = /\bFEDERAL\b/.test(upper) ? 'federal' : /\bSTATE\b/.test(upper) ? 'state' : 'private'

  return { id, name, type, category, state, catchmentStates: [] }
}

/**
 * id -> school name. Prefers the full map from ibass-listing.mjs
 * (institutions.json), falling back to the saved listing page.
 */
function loadSchoolNames() {
  const map = new Map()
  if (existsSync(INSTITUTIONS_JSON)) {
    const names = JSON.parse(readFileSync(INSTITUTIONS_JSON, 'utf8'))
    for (const [id, school] of Object.entries(names)) {
      if (school) map.set(Number(id), school)
    }
    return map
  }
  if (!existsSync(LISTING_PAGE)) return map
  const html = readFileSync(LISTING_PAGE, 'utf8')
  const re = /brochure-courses\?id=(\d+)&(?:amp;)?school=([^"]+)"/gi
  let m
  while ((m = re.exec(html))) {
    map.set(Number(m[1]), decodeURIComponent(m[2].replace(/&amp;/g, '&')))
  }
  return map
}

/** Structured O'level entries from the brochure prose. */
function parseOlevel(text) {
  const original = (text ?? '').replace(/\s+/g, ' ').trim()
  if (!original) return []

  // "English Language not Literature in English" means Literature is NOT
  // required - drop negated subjects before scanning for mandates.
  const clean = original
    .replace(/\bnot\s+(Literature in English|English Language|Mathematics)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  const reqs = []
  if (/credit passes?[^.]{0,80}English Language/i.test(clean)) {
    reqs.push({ subject: 'English', minGrade: 6, isMandatory: true })
  }
  if (/credit passes?[^.]{0,120}Mathematics/i.test(clean)) {
    reqs.push({ subject: 'Mathematics', minGrade: 6, isMandatory: true })
  }

  // Explicit "credit in <subject>" mandates beyond English/Mathematics.
  // Only the direct-credit clause counts: everything after "from:" / "the
  // following" is a list of electives, and "any/two/three of" is not a
  // requirement for every listed subject.
  const directClause = clean.split(/from:?|the following/i)[0]
  for (const subject of subjectsIn(directClause)) {
    if (subject === 'English' || subject === 'Mathematics') continue
    const re = new RegExp(
      `credit(?: pass)?(?:es)?([^.]{0,60}?)${subject.split(' ')[0]}`,
      'i'
    )
    const m = directClause.match(re)
    if (m && !/\b(any|one|two|three|four|of|or)\b/i.test(m[1])) {
      reqs.push({ subject, minGrade: 6, isMandatory: true })
    }
  }

  // Keep the full wording so nothing is lost.
  reqs.push({ subject: 'Brochure requirement', minGrade: 6, isMandatory: false, note: original })
  return reqs
}

/** UTME combination: English is always required; keep the brochure wording. */
function parseUtme(text) {
  const clean = (text ?? '').replace(/\s+/g, ' ').trim()
  if (!clean) return ['English']

  const named = subjectsIn(clean).filter((s) => s !== 'English')
  const isGeneric = /any\s+(three|two|of)/i.test(clean)

  return ['English', ...named, ...(isGeneric ? [clean] : [])]
}

function inferTrack(utmeNamed, course) {
  // Only the course name and explicitly named UTME subjects count - the
  // O'level prose lists electives ("Biology, Physics, Chemistry...") that
  // would otherwise mark every course as science.
  const all = [...utmeNamed, course].join(' ')
  if (
    /\b(medicine|nursing|pharmacy|engineering|science|technology|physics|chemistry|biology|agricultural|laboratory|computer|statistics|architecture|surveying|quantity|building|anatomy|physiology|medical|estate management|urban)\b/i.test(
      all
    )
  ) {
    return 'science'
  }
  if (
    /\b(account|banking|business|marketing|commerce|economics|finance|insurance|administration|management|office technology|secretarial)\b/i.test(
      all
    )
  ) {
    return 'commercial'
  }
  return 'arts'
}

const slug = (value) =>
  value
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)

function defaultDuration(category, course) {
  if (category === 'polytechnic') return 2 // National Diploma
  if (category === 'college-of-education') return 3 // NCE
  if (/medicine|surgery/i.test(course) && !/veterinary/i.test(course)) return 6
  if (/pharmacy|nursing|law\b|engineering|architecture|quantity surveying/i.test(course)) return 5
  if (/veterinary medicine/i.test(course)) return 6
  return 4
}

/** Faculty from the course name (the brochure rows do not include it). */
function inferFaculty(course) {
  if (/medicine|surgery|nursing|pharmacy|anatomy|physiology|medical|health|radiography|physiotherapy|dentistry/i.test(course)) {
    return 'Health Sciences'
  }
  if (/engineering/i.test(course)) return 'Engineering'
  if (/computer|statistics|physics|chemistry|biology|microbiology|mathematics|science|laboratory|geology|biochemistry/i.test(course)) {
    return 'Science'
  }
  if (/account|banking|business|marketing|insurance|administration|management|office|secretarial|finance|public administration|estate management/i.test(course)) {
    return 'Management Sciences'
  }
  if (/law\b/i.test(course)) return 'Law'
  if (/mass comm|journalism|communication/i.test(course)) return 'Communication'
  if (/architect|building|quantity surveying|urban|regional planning/i.test(course)) {
    return 'Environmental Sciences'
  }
  if (/education/i.test(course)) return 'Education'
  if (/agric/i.test(course)) return 'Agriculture'
  return 'General'
}

// ---- Run -------------------------------------------------------------
const schoolNames = loadSchoolNames()
const files = existsSync(DETAILS_DIR)
  ? readdirSync(DETAILS_DIR).filter((f) => /^brochure-courses-id-\d+\.json$/.test(f))
  : []

if (files.length === 0) {
  console.error('No detail files found in data/raw/ibass/details - run ibass-details.mjs first.')
  process.exit(1)
}

const institutions = []
const usedIds = new Set()

for (const file of files.sort()) {
  const institutionId = Number(file.match(/id-(\d+)\.json/)[1])
  const school = schoolNames.get(institutionId)
  const institution = institutionFromSchool(
    school ? slug(school.split(',')[0]) : `INST-${institutionId}`,
    school ?? `Institution ${institutionId}`
  )

  // Ensure globally unique institution ids.
  let base = institution.id
  let n = 2
  while (usedIds.has(institution.id)) institution.id = `${base}-${n++}`
  usedIds.add(institution.id)

  const rows = JSON.parse(readFileSync(join(DETAILS_DIR, file), 'utf8'))
  const programmes = []

  for (const row of rows) {
    const courseName = titleCase(row.course ?? '')
    if (!courseName) continue

    const subjects = parseUtme(row.subjects)
    // Track inference uses only concrete subject names, never the raw
    // generic phrase (e.g. "Arts/Social Science/Physical Science").
    const namedSubjects = subjectsIn(row.subjects ?? '')
    programmes.push({
      id: `${slug(courseName)}-${institution.id}`,
      name: courseName,
      faculty: inferFaculty(courseName),
      track: inferTrack(namedSubjects, courseName),
      durationYears: defaultDuration(institution.category, courseName),
      utmeSubjects: subjects,
      olevelRequirements: parseOlevel(row.olevel),
      cutoffMerit: null,
      postUtmeType: 'screening',
      postUtmeWeight: 0.4,
    })
  }

  institutions.push({ ...institution, programmes })
}

mkdirSync(dirname(OUT_PATH), { recursive: true })
writeFileSync(
  OUT_PATH,
  JSON.stringify(
    { session: '2026/2027', source: 'JAMB IBASS brochure', institutions },
    null,
    2
  ) + '\n'
)

const programmeCount = institutions.reduce((sum, i) => sum + i.programmes.length, 0)
console.log(`Parsed ${institutions.length} institutions, ${programmeCount} programmes -> ${OUT_PATH}`)
