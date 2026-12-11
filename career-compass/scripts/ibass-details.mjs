// Extracts ALL course requirement rows from one IBASS institution page by
// clicking every "View Details" button (across programme-list pages) and
// reading the details table after each click.
//
// Usage:
//   node scripts/ibass-details.mjs --url "https://ibass.jamb.gov.ng/brochure-courses?id=1"
//
// Output: data/raw/ibass/details/<slug>.json
//   [{ course, directEntry, olevel, subjects }, ...]
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const arg = (name) => {
  const i = process.argv.indexOf(name)
  return i > -1 ? process.argv[i + 1] : undefined
}

const URL_ARG = arg('--url') ?? 'https://ibass.jamb.gov.ng/brochure-courses?id=1'
const PORT = 9335
const READY_TIMEOUT_MS = 600_000
const ROW_WAIT_MS = 25_000
const MAX_LIST_PAGES = 40

const slug =
  URL_ARG.replace(/^https?:\/\/[^/]+/, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-+|-+$/g, '') ||
  'institution'
const outDir = join(process.cwd(), 'data/raw/ibass/details')
mkdirSync(outDir, { recursive: true })

// Persistent profile: caches the heavy app bundle between runs.
const profile = join(process.cwd(), 'data/raw/ibass/chrome-profile-details')
mkdirSync(profile, { recursive: true })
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

// Reads every detail-table row currently rendered in the DOM.
const EXTRACT_ROWS = `(() => {
  const out = []
  for (const table of document.querySelectorAll('table')) {
    const head = table.querySelector('thead')?.innerText ?? ''
    if (!/level requirements/i.test(head)) continue
    for (const tr of table.querySelectorAll('tbody tr')) {
      const tds = [...tr.querySelectorAll('td')].map((td) => td.innerText.trim())
      if (tds.length >= 4 && tds[0]) {
        out.push({ course: tds[0], directEntry: tds[1], olevel: tds[2], subjects: tds[3] })
      }
    }
  }
  return out
})()`

// Clicks the first unclicked "View Details" button; returns its course name.
const CLICK_NEXT_BUTTON = `(() => {
  const btns = [...document.querySelectorAll('div')].filter(
    (d) => d.textContent.trim() === 'View Details' && !d.dataset.ibassClicked
  )
  if (!btns.length) return null
  btns[0].dataset.ibassClicked = '1'
  btns[0].click()
  return true
})()`

// Closes the details panel when a Close button is present.
const CLOSE_DETAILS = `(() => {
  const c = [...document.querySelectorAll('div')].find((d) => d.textContent.trim() === 'Close')
  if (!c) return false
  c.click()
  return true
})()`

// Clicks the pagination "Next" control inside the programme list.
const CLICK_NEXT_PAGE = `(() => {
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
console.log(`→ navigating ${URL_ARG}`)

if (!(await navigateAndWait())) {
  console.log('✗ programme list never rendered')
  ws.close()
  chrome.kill()
  process.exit(1)
}
console.log('✓ programme list rendered')

// Reports whether the most recently expanded row already has requirement text.
const ROW_STATE = `(() => {
  let last = null
  for (const table of document.querySelectorAll('table')) {
    if (!/level requirements/i.test(table.querySelector('thead')?.innerText ?? '')) continue
    for (const tr of table.querySelectorAll('tbody tr')) {
      const tds = [...tr.querySelectorAll('td')]
      if (tds.length >= 4) last = tds
    }
  }
  if (!last) return { lastFilled: false, course: '' }
  return {
    lastFilled: Boolean(last[2].innerText.trim() || last[3].innerText.trim()),
    course: last[0].innerText.trim(),
  }
})()`

// Clicks the "View Details" button belonging to a specific course name.
const clickCourse = (courseName) => `(() => {
  const wanted = ${JSON.stringify(courseName)}.toLowerCase()
  const btns = [...document.querySelectorAll('div')].filter(
    (d) => d.textContent.trim() === 'View Details'
  )
  for (const b of btns) {
    const course = (b.parentElement?.querySelector('p')?.textContent ?? '').trim().toLowerCase()
    if (course === wanted) {
      b.click()
      return true
    }
  }
  return false
})()`

/** Navigates to the institution page and waits for the programme list. */
async function navigateAndWait() {
  await send('Page.navigate', { url: URL_ARG })
  const deadline = Date.now() + READY_TIMEOUT_MS
  while (Date.now() < deadline) {
    if (await evaluate(`document.body.innerText.includes('View Details')`)) return true
    await sleep(3000)
  }
  return false
}

/** Waits until the last expanded row has requirement text (or times out). */
async function waitForRow() {
  const deadline = Date.now() + ROW_WAIT_MS
  while (Date.now() < deadline) {
    const { lastFilled } = (await evaluate(ROW_STATE)) ?? {}
    if (lastFilled) return true
    await sleep(2000)
  }
  return false
}

// Keeps the best (most complete) row per course name.
const collected = new Map()
const mergeRows = (rows) => {
  for (const row of rows ?? []) {
    const existing = collected.get(row.course)
    const score = (r) => (r.olevel ? 1 : 0) + (r.subjects ? 1 : 0)
    if (!existing || score(row) > score(existing)) collected.set(row.course, row)
  }
}

let noProgressPages = 0

for (let listPage = 1; listPage <= MAX_LIST_PAGES; listPage++) {
  const before = collected.size

  // Click every "View Details" on this list page.
  for (let n = 0; n < 60; n++) {
    const clicked = await evaluate(CLICK_NEXT_BUTTON)
    if (!clicked) break

    // Wait for the slow server to fill in this row's requirements.
    await waitForRow()

    mergeRows(await evaluate(EXTRACT_ROWS))
    await evaluate(CLOSE_DETAILS)
    await sleep(1200)
  }

  console.log(`  page ${listPage}: ${collected.size - before} new courses (total ${collected.size})`)

  noProgressPages = collected.size === before ? noProgressPages + 1 : 0
  if (noProgressPages > 0) break // the Next click did not reveal anything new

  if (!(await evaluate(CLICK_NEXT_PAGE))) break
  await sleep(4000)
}

// ---- Retry pass ------------------------------------------------------
// A row can come back empty because the server has no requirements for
// that course, or because the capture failed. Retry each empty course
// once on a freshly reloaded page, targeting it by name. Only courses
// still empty afterwards are marked verifiedEmpty.
const MAX_RETRIES = 10
const isEmpty = (r) => !r.olevel && !r.subjects
const toRetry = [...collected.values()].filter(isEmpty).map((r) => r.course).slice(0, MAX_RETRIES)
const verifiedEmpty = new Set()

for (const courseName of toRetry) {
  console.log(`  ↻ retrying ${courseName}`)
  if (!(await navigateAndWait())) break

  let clicked = false
  for (let p = 0; p < MAX_LIST_PAGES && !clicked; p++) {
    clicked = await evaluate(clickCourse(courseName))
    if (clicked) break
    if (!(await evaluate(CLICK_NEXT_PAGE))) break
    await sleep(4000)
  }
  if (!clicked) {
    console.log('    ✗ button not found')
    continue
  }

  await waitForRow()
  mergeRows(await evaluate(EXTRACT_ROWS))
  const row = collected.get(courseName)
  if (row && !isEmpty(row)) {
    console.log('    ✓ recovered')
  } else {
    verifiedEmpty.add(courseName)
    console.log('    ✗ still empty after retry (no requirements on the server)')
  }
  await evaluate(CLOSE_DETAILS)
}

const rows = [...collected.values()].map((r) => ({
  ...r,
  ...(verifiedEmpty.has(r.course) ? { verifiedEmpty: true } : {}),
}))
const outPath = join(outDir, `${slug}.json`)
writeFileSync(outPath, JSON.stringify(rows, null, 2) + '\n')
console.log(`✓ saved ${rows.length} course rows -> ${outPath}`)

ws.close()
chrome.kill()