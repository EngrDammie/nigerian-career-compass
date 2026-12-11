// Opens one IBASS institution page in headless Chrome, clicks the first N
// "View Details" buttons and dumps the resulting DOM for inspection.
//
// Usage:
//   node scripts/ibass-details.mjs --url "https://ibass.jamb.gov.ng/brochure-courses?id=1" --clicks 1
//
// Output: data/raw/ibass/details/<slug>-click<N>.html
import { spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const arg = (name) => {
  const i = process.argv.indexOf(name)
  return i > -1 ? process.argv[i + 1] : undefined
}

const URL_ARG = arg('--url') ?? 'https://ibass.jamb.gov.ng/brochure-courses?id=1'
const CLICKS = Number(arg('--clicks') ?? 1)
const PORT = 9334
const READY_TIMEOUT_MS = 600_000

const slug = URL_ARG.replace(/^https?:\/\/[^/]+/, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-+|-+$/g, '')
const outDir = join(process.cwd(), 'data/raw/ibass/details')
mkdirSync(outDir, { recursive: true })

const profile = mkdtempSync(join(tmpdir(), 'chrome-details-'))
const chrome = spawn('google-chrome', [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${profile}`,
  'about:blank',
], { stdio: 'ignore' })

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

await send('Page.enable')
await send('Runtime.enable')
console.log(`→ navigating ${URL_ARG}`)
await send('Page.navigate', { url: URL_ARG })

// Wait until the programme list is rendered.
const deadline = Date.now() + READY_TIMEOUT_MS
let ready = false
while (Date.now() < deadline) {
  const hasList = await evaluate(`document.body.innerText.includes('View Details')`)
  if (hasList) {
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

// Click the first N "View Details" buttons.
for (let n = 1; n <= CLICKS; n++) {
  const clicked = await evaluate(`(() => {
    const btns = [...document.querySelectorAll('div')].filter(
      (d) => d.textContent.trim() === 'View Details' && !d.dataset.ibassClicked
    )
    if (!btns.length) return null
    const btn = btns[0]
    btn.dataset.ibassClicked = '1'
    const course = btn.parentElement?.querySelector('p')?.textContent?.trim() ?? ''
    btn.click()
    return course
  })()`)
  if (!clicked) {
    console.log(`✗ no more buttons after ${n - 1} clicks`)
    break
  }
  console.log(`✓ (${n}) clicked View Details for: ${clicked}`)
  await sleep(4000)
}

const html = await evaluate('document.documentElement.outerHTML')
const outPath = join(outDir, `${slug}-click${CLICKS}.html`)
writeFileSync(outPath, html)
console.log(`saved ${Math.round(html.length / 1024)} kB -> ${outPath}`)

ws.close()
chrome.kill()
