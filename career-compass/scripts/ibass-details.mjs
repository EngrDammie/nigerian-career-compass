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
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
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

const profile = mkdtempSync(join(tmpdir(), 'chrome-details-'))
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
await send('Page.navigate', { url: URL_ARG })

const deadline = Date.now() + READY_TIMEOUT_MS
let ready = false
while (Date.now() < deadline) {
  if (await evaluate(`document.body.innerText.includes('View Details')`)) {
    ready = true
    break
  }
  await sleep(3000)
}
if (!ready) {
  console.log('✗ programme list never rendered')
  ws.close()
  chrome.kill()
  process.exit(1)
}
console.log('✓ programme list rendered')

// Counts detail rows and how many already have requirement text.
const ROW_STATE = `(() => {
  let total = 0
  let filled = 0
  for (const table of document.querySelectorAll('table')) {
    if (!/level requirements/i.test(table.querySelector('thead')?.innerText ?? '')) continue
    for (const tr of table.querySelectorAll('tbody tr')) {
      const tds = [...tr.querySelectorAll('td')]
      if (tds.length < 4) continue
      total++
      if (tds[2].innerText.trim() || tds[3].innerText.trim()) filled++
    }
  }
  return { total, filled }
})()`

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
    const deadline = Date.now() + ROW_WAIT_MS
    while (Date.now() < deadline) {
      const { total, filled } = (await evaluate(ROW_STATE)) ?? { total: 0, filled: 0 }
      if (total > 0 && filled === total) break
      await sleep(2000)
    }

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

const rows = [...collected.values()]
const outPath = join(outDir, `${slug}.json`)
writeFileSync(outPath, JSON.stringify(rows, null, 2) + '\n')
console.log(`✓ saved ${rows.length} course rows -> ${outPath}`)

ws.close()
chrome.kill()
