// Probes the IBASS brochure SPA for its data source by driving headless
// Chrome over the DevTools Protocol and logging every XHR/fetch request.
// Usage: node scripts/probe-jamb-network.mjs [url]
import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const TARGET = process.argv[2] ?? 'https://ibass.jamb.gov.ng/brochure-by-institution'
const PORT = 9333
const profile = mkdtempSync(join(tmpdir(), 'chrome-probe-'))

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

// Wait for the DevTools endpoint to come up.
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
const requests = []

ws.addEventListener('message', (event) => {
  const msg = JSON.parse(event.data)
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg.result)
    pending.delete(msg.id)
  }
  if (msg.method === 'Network.requestWillBeSent') {
    const { request } = msg.params
    if (request.url.includes('ibass.jamb.gov.ng')) {
      requests.push({ url: request.url, method: request.method, type: msg.params.type })
    }
  }
  if (msg.method === 'Network.responseReceived') {
    const entry = requests.find((r) => r.url === msg.params.response.url)
    if (entry) {
      entry.status = msg.params.response.status
      entry.mimeType = msg.params.response.mimeType
    }
  }
})

const send = (method, params = {}) =>
  new Promise((resolve) => {
    const msgId = ++id
    pending.set(msgId, resolve)
    ws.send(JSON.stringify({ id: msgId, method, params }))
  })

await send('Network.enable')
await send('Page.enable')
await send('Page.navigate', { url: TARGET })

// Give the slow server plenty of time to load and fire its requests.
await sleep(150_000)

const report = requests
  .filter((r) => !/\.(js|css|png|jpg|svg|woff2?|ico)(\?|$)/.test(r.url))
  .map((r) => `${r.status ?? '?'} ${r.type.padEnd(10)} ${r.url}`)
  .join('\n')

writeFileSync('/tmp/jamb-network.txt', report || 'no requests captured')
console.log(report || 'no requests captured')

ws.close()
chrome.kill()
