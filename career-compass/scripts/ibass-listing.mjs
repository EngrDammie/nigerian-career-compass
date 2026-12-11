// Crawls the institution listing (84 pages, 20 institutions each) and builds
// the id -> school-name map. Institution detail pages carry no name, so this
// map is the only source for names.
//
// Usage: node scripts/ibass-listing.mjs
// Output: data/raw/ibass/institutions.json
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT_DIR = join(root, 'data/raw/ibass')
const OUT_PATH = join(OUT_DIR, 'institutions.json')
const START_URL = 'https://ibass.jamb.gov.ng/brochure-by-institution'
const PORT = 9336
const MAX_PAGES = 120

mkdirSync(OUT_DIR, { recursive: true })

const names = existsSync(OUT_PATH) ? JSON.parse(readFileSync(OUT_PATH, 'utf8')) : {}

const profile = mkdtempSync(join(tmpdir(), 'chrome-listing-'))
const chrome = spawn(
  'google-chrome',
  [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profile}`,
    'about:blank',
  ],
  { stdio: 'ignore' }
)

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function getJson(path) {
  const res = await fetch(`http://127.0.0.1:${PORT}${path}`)
  return res.json()
}

let targets = null
for (let i = 0; i < 40 && !targets; i++) {
  try {
    targets = await getJson('/json')
  } catch {
    await sleep(500)
  }
}
if (!targets) {
  chrome.kill()
  throw new Error('Chrome DevTools endpoint never started')
}

const page = targets.find((t) => t.type === 'page')
const ws = new WebSocket(page.webSocketDebuggerUrl)
await new Promise((resolve) => ws.addEventListener('open', resolve))

let id = 0
const pending = new Map()
ws.addEventListener('message', (event) => {
  const msg = JSON.parse(event.data)
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg)
    pending.delete(msg.id)
  }
})
const send = (method, params = {}) =>
  new Promise((resolve) => {
    const msgId = ++id
    pending.set(msgId, resolve)
    ws.send(JSON.stringify({ id: msgId, method, params }))
  })
const evaluate = async (expression) => {
  const res = await send('Runtime.evaluate', { expression, returnByValue: true })
  return res.result?.result?.value
}

const EXTRACT = `(() => {
  const rows = []
  for (const a of document.querySelectorAll('a')) {
    try {
      const u = new URL(a.href)
      if (!u.pathname.includes('brochure-courses')) continue
      const id = u.searchParams.get('id')
      const school = u.searchParams.get('school')
      if (id) rows.push([Number(id), school ?? ''])
    } catch {}
  }
  return rows
})()`

const CLICK_NEXT = `(() => {
  const candidates = [...document.querySelectorAll('div,p')].filter(
    (el) => el.textContent.trim() === 'Next' && el.children.length === 0
  )
  const el = candidates[candidates.length - 1]
  if (!el) return false
  ;(el.closest('.cursor-pointer') ?? el).click()
  return true
})()`

await send('Page.enable')
await send('Runtime.enable')
console.log(`→ navigating ${START_URL}`)
await send('Page.navigate', { url: START_URL })

const waitFor = async (expression, timeoutMs = 600_000) => {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (await evaluate(expression)) return true
    await sleep(3000)
  }
  return false
}

if (!(await waitFor(`document.querySelector('a[href*="brochure-courses"]') !== null`))) {
  console.log('✗ institution list never rendered')
  ws.close()
  chrome.kill()
  process.exit(1)
}

for (let pageNo = 1; pageNo <= MAX_PAGES; pageNo++) {
  const before = Object.keys(names).length
  const rows = (await evaluate(EXTRACT)) ?? []
  for (const [instId, school] of rows) {
    if (!names[instId]) names[instId] = school
  }
  writeFileSync(OUT_PATH, JSON.stringify(names, null, 2) + '\n')
  console.log(`  page ${pageNo}: ${rows.length} entries, +${Object.keys(names).length - before} new (total ${Object.keys(names).length})`)

  const firstId = rows.length ? String(rows[0][0]) : null

  if (!(await evaluate(CLICK_NEXT))) {
    console.log('  no Next control - reached the last page')
    break
  }

  // Wait until the list actually changes.
  const changed = await waitFor(
    `(() => {
      const a = document.querySelector('a[href*="brochure-courses"]')
      if (!a) return false
      const u = new URL(a.href)
      return u.searchParams.get('id') !== ${JSON.stringify(firstId)}
    })()`,
    180_000
  )
  if (!changed) {
    console.log('  ✗ list did not change after Next - stopping')
    break
  }
}

console.log(`✓ saved ${Object.keys(names).length} institution names -> ${OUT_PATH}`)

ws.close()
chrome.kill()
