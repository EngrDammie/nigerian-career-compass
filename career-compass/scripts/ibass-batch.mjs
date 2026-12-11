// Sequential batch runner for the IBASS details crawl. Resumable:
// institutions whose JSON already exists are skipped, and failures are
// marked with a .failed file so they are not retried every run.
//
// Usage:
//   node scripts/ibass-batch.mjs --from 1 --to 1800
//   node scripts/ibass-batch.mjs --from 1 --to 1800 --retry-failed
//
// Recommended: run it overnight. Progress goes to data/raw/ibass/batch.log
import { spawnSync } from 'node:child_process'
import { appendFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const DETAILS_DIR = join(root, 'data/raw/ibass/details')
const LOG_PATH = join(root, 'data/raw/ibass/batch.log')

const arg = (name) => {
  const i = process.argv.indexOf(name)
  return i > -1 ? process.argv[i + 1] : undefined
}

const from = Number(arg('--from') ?? 1)
const to = Number(arg('--to') ?? 1800)
const retryFailed = process.argv.includes('--retry-failed')

mkdirSync(DETAILS_DIR, { recursive: true })

const log = (line) => {
  const entry = `[${new Date().toISOString()}] ${line}`
  console.log(entry)
  appendFileSync(LOG_PATH, entry + '\n')
}

log(`batch start: ids ${from}-${to}${retryFailed ? ' (retrying failed)' : ''}`)

let done = 0
let skipped = 0
let failed = 0

for (let id = from; id <= to; id++) {
  const outPath = join(DETAILS_DIR, `brochure-courses-id-${id}.json`)
  const failedPath = outPath + '.failed'

  if (existsSync(outPath)) {
    skipped++
    continue
  }
  if (existsSync(failedPath) && !retryFailed) {
    skipped++
    continue
  }

  log(`→ id ${id}`)
  const result = spawnSync(
    process.execPath,
    ['scripts/ibass-details.mjs', '--url', `https://ibass.jamb.gov.ng/brochure-courses?id=${id}`],
    { cwd: root, stdio: 'inherit' }
  )

  if (result.status === 0) {
    done++
  } else {
    failed++
    writeFileSync(failedPath, new Date().toISOString() + '\n')
    log(`✗ id ${id} failed (exit ${result.status}) - marked .failed`)
  }
}

log(`batch done: ${done} fetched, ${skipped} skipped, ${failed} failed`)
