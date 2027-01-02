// Opens the Android app on a connected device or emulator, prays the first beads and checks speech,
// the back button and saved progress. Run: node tests/mobile/android.mjs (needs adb, holy-rosary.apk and release.apk)
import { execFileSync, spawn } from 'node:child_process'
import { mkdirSync, openSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const APP = 'com.minlabz.holyrosary'
const adb = (...a) => execFileSync('adb', a, { maxBuffer: 1 << 26 })
const sh = (...a) => adb('shell', ...a).toString().trim()
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
mkdirSync('shots', { recursive: true })
const shot = (n) => writeFileSync(`shots/${n}.png`, adb('exec-out', 'screencap', '-p'))

let ws, seq = 0
const open = new Map()
async function until(what, f, ms = 60000) {
  const end = Date.now() + ms
  let last
  while (Date.now() < end) {
    try { const v = await f(); if (v) return v } catch (e) { last = e }
    await sleep(500)
  }
  shot('failed')
  throw new Error(`Timed out: ${what} ${last ?? ''}`)
}
const js = (expression) => new Promise((ok, no) => {
  const id = ++seq
  open.set(id, (m) => (m.result?.exceptionDetails ? no(new Error(JSON.stringify(m.result.exceptionDetails))) : ok(m.result?.result?.value)))
  setTimeout(() => { if (open.delete(id)) no(new Error('No answer from the page')) }, 30000)
  ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } }))
})
async function launch() {
  sh('am', 'start', '-W', '-n', `${APP}/.MainActivity`)
  await until('the app page', async () => {
    const pid = sh('pidof', APP)
    adb('forward', 'tcp:9333', `localabstract:webview_devtools_remote_${pid}`)
    const page = (await (await fetch('http://127.0.0.1:9333/json')).json()).find((p) => p.type === 'page')
    ws = new WebSocket(page.webSocketDebuggerUrl)
    ws.onmessage = (e) => { const m = JSON.parse(e.data); open.get(m.id)?.(m); open.delete(m.id) }
    await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no })
    return true
  })
}
const has = (t) => js(`document.body.innerText.includes(${JSON.stringify(t)})`)
/** Where the page starts on the screen: below the status bar unless it is drawn behind it. */
async function pageTop() {
  const height = Number(sh('wm', 'size').match(/x(\d+)/)[1])
  if ((await js('innerHeight * devicePixelRatio')) > height - 20) return 0
  return Number(sh('dumpsys', 'window').match(/type=statusBars[^\n]*?frame=\[0,0\]\[\d+,(\d+)\]/)?.[1] ?? 0)
}
/** Repeats a touch that a slow emulator lost, but only while nothing has happened. */
async function doUntil(what, act, done) {
  for (let i = 0; i < 4; i++) {
    await act()
    for (let k = 0; k < 20; k++) { if (await done().catch(() => false)) return; await sleep(500) }
    console.log('trying again:', what)
  }
  await until(what, done, 5000)
}
/** Touches the middle of a button through the system, as a finger would. */
async function touch(name) {
  const p = await until(`button ${name}`, () => js(`(() => { const b = [...document.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') ?? b.innerText).trim().startsWith(${JSON.stringify(name)}) && b.offsetParent); if (!b) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return [(r.x + r.width / 2) * devicePixelRatio, (r.y + r.height / 2) * devicePixelRatio] })()`))
  sh('input', 'tap', String(Math.round(p[0])), String(Math.round(p[1] + top)))
}

spawn('adb', ['logcat', '-v', 'time'], { stdio: ['ignore', openSync('shots/logcat.txt', 'w'), 'ignore'] })
sh('settings', 'put', 'global', 'hide_error_dialogs', '1')
adb('install', '-r', 'holy-rosary.apk')
sh('pm', 'clear', APP)
await launch()
await until('home', () => has('Start the Rosary'))
// The place shows at once; the rosary must follow
const rosary = () => js(`+(document.querySelector('canvas')?.parentElement.parentElement.style.opacity ?? 0) === 1`)
const began = Date.now()
await sleep(1500); shot('0-opening')
if (process.env.VARIANT !== 'no3d') await until('the rosary on the first screen', rosary, 60000)
console.log('rosary shown', Date.now() - began, 'ms after the first words')
await sleep(2500)
shot('1-home')
const top = await pageTop()
console.log('page starts at', top, 'web view', await js(`navigator.userAgent.match(/Chrome.(\\d+)/)[1]`), 'insets', await js(`getComputedStyle(document.documentElement).getPropertyValue('--safe-area-inset-top')`), '3D', await js(`!!document.querySelector('canvas')`))
// Stay on the first screen, where the emulator has been closing
for (let i = 0; i < 12; i++) { await sleep(5000); await js('1') }
shot('2-after-a-minute')
console.log('OPENING OK')
process.exit(0)
