// Crawls the IBASS brochure-by-institution SPA with headless Chrome and a
// resume ledger, so it can be stopped and restarted at any time.
//
// Usage:
//   node scripts/scrape-ibass.mjs [--limit N] [--timeout-ms MS]
//
// Output:
//   data/raw/ibass/ledger.json     - crawl state (seen + pending URLs)
//   data/raw/ibass/pages/*.html    - rendered DOM of every fetched page
//
// The ledger deduplicates URLs, so re-running continues where it stopped.
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const RAW_DIR = join(root, 'data/raw/ibass')
const PAGES_DIR = join(RAW_DIR, 'pages')
const LEDGER_PATH = join(RAW_DIR, 'ledger.json')

const START_URL = 'https://ibass.jamb.gov.ng/brochure-by-institution'
const HOST = 'ibass.jamb.gov.ng'

const limitArg = process.argv.indexOf('--limit')
const LIMIT = limitArg > -1 ? Number(process.argv[limitArg + 1]) : Infinity
const timeoutArg = process.argv.indexOf('--timeout-ms')
const PAGE_TIMEOUT = timeoutArg > -1 ? Number(process.argv[timeoutArg + 1]) : 600_000

mkdirSync(PAGES_DIR, { recursive: true })

const ledger = existsSync(LEDGER_PATH)
  ? JSON.parse(readFileSync(LEDGER_PATH, 'utf8'))
  : { seen: {}, pending: [START_URL] }
ledger.attempts ??= {}

const MAX_ATTEMPTS = 3

if (ledger.pending.length === 0 && Object.keys(ledger.seen).length === 0) {
  ledger.pending.push(START_URL)
}

const saveLedger = () => writeFileSync(LEDGER_PATH, JSON.stringify(ledger, null, 2) + '\n')

const slug = (url) =>
  url
    .replace(`https://${HOST}`, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'home'

/** Render one URL with headless Chrome and return the final DOM. */
function render(url) {
  return new Promise((resolve) => {
    const proc = spawn('google-chrome', [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--virtual-time-budget=120000',
      '--dump-dom',
      url,
    ])
    let out = ''
    proc.stdout.on('data', (chunk) => (out += chunk))
    const timer = setTimeout(() => {
      proc.kill('SIGKILL')
      resolve(null)
    }, PAGE_TIMEOUT)
    proc.on('close', (code) => {
      clearTimeout(timer)
      resolve(code === 0 && out.includes('<html') ? out : null)
    })
  })
}

/** Extract hrefs from rendered HTML, resolved against the page URL. */
function extractLinks(html, baseUrl) {
  const links = []
  const re = /<a\b[^>]*href="([^"]+)"[^>]*>/gi
  let m
  while ((m = re.exec(html))) {
    try {
      const url = new URL(m[1], baseUrl)
      if (url.host !== HOST) continue
      links.push(url.origin + url.pathname + url.search)
    } catch {
      // ignore malformed hrefs
    }
  }
  return [...new Set(links)]
}

/** Queue any same-site links we have not fetched yet. */
function enqueue(links) {
  let added = 0
  for (const url of links) {
    if (ledger.seen[url] || ledger.pending.includes(url)) continue
    ledger.pending.push(url)
    added++
  }
  return added
}

let fetched = 0
while (ledger.pending.length > 0 && fetched < LIMIT) {
  const url = ledger.pending.shift()
  if (ledger.seen[url]) continue

  console.log(`→ (${fetched + 1}) ${url}`)
  const html = await render(url)

  if (!html) {
    ledger.attempts[url] = (ledger.attempts[url] ?? 0) + 1
    if (ledger.attempts[url] < MAX_ATTEMPTS) {
      ledger.pending.push(url)
      console.log(`  ✗ failed/timed out (attempt ${ledger.attempts[url]}/${MAX_ATTEMPTS}, will retry)`)
    } else {
      ledger.seen[url] = 'failed'
      console.log(`  ✗ failed/timed out after ${MAX_ATTEMPTS} attempts, giving up`)
    }
  } else {
    writeFileSync(join(PAGES_DIR, slug(url) + '.html'), html)
    ledger.seen[url] = 'fetched'
    const links = extractLinks(html, url)
    const added = enqueue(links)
    console.log(`  ✓ ${Math.round(html.length / 1024)} kB, ${links.length} links, ${added} new`)
  }

  fetched++
  saveLedger()
}

saveLedger()
console.log(`Done this run. Fetched ${fetched}. Pending: ${ledger.pending.length}. See ${LEDGER_PATH}`)
