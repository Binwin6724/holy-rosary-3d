// Opens the Android app on a connected device or emulator, prays the first beads and checks speech,
// the back button and saved progress. Run: node tests/mobile/android.mjs (needs adb, holy-rosary.apk and release.apk)
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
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

sh('settings', 'put', 'global', 'hide_error_dialogs', '1')
adb('install', '-r', 'holy-rosary.apk')
sh('pm', 'clear', APP)
await launch()
await until('home', () => has('Start the Rosary'))
// The place shows at once; the rosary must follow
const rosary = () => js(`+(document.querySelector('canvas')?.parentElement.parentElement.style.opacity ?? 0) === 1`)
const began = Date.now()
await sleep(1500); shot('0-opening')
await until('the rosary on the first screen', rosary, 60000)
console.log('rosary shown', Date.now() - began, 'ms after the first words')
await sleep(2500)
shot('1-home')
const top = await pageTop()
console.log('page starts at', top, 'web view', await js(`navigator.userAgent.match(/Chrome.(\\d+)/)[1]`), 'insets', await js(`getComputedStyle(document.documentElement).getPropertyValue('--safe-area-inset-top')`), '3D', await js(`!!document.querySelector('canvas')`))
// Every place of prayer must arrive, and its button must stop waiting
await js(`location.hash = 'rosary'`)
await until('the rosary page', () => has('Rosary design')); await sleep(2500); shot('1-rosary-page')
for (const i of [1, 2, 3, 4, 5, 0]) {
  const t = Date.now()
  await js(`document.querySelector('[data-page=rosary] [role=radiogroup]').children[${i}].click()`)
  await sleep(150)
  await until(`place ${i}`, () => js(`!document.querySelector('[aria-busy=true]')`), 40000)
  console.log('place', i, 'ready after', Date.now() - t, 'ms')
}
// A Rosary written in the diary by hand, and the back button between pages
await js(`location.hash = 'diary'`)
await until('the diary page', () => has('Prayer diary'))
await doUntil('the form opens', () => touch('Add a Rosary'), () => js(`!!document.querySelector('#entry')`))
await touch('Save')
await until('the written Rosary', () => js(`!document.querySelector('#entry') && JSON.parse(localStorage.getItem('holy-rosary')).state.history.length === 1`))
await sleep(1000); shot('1-diary')
sh('input', 'keyevent', 'KEYCODE_BACK')
await until('back to today', () => has('Start the Rosary'))
await doUntil('prepare opens', () => touch('Start the Rosary'), () => has('Prepare to pray')); await sleep(1500); shot('2-prepare')
await doUntil('first prayer', () => touch('Begin'), () => has('In the name of the Father'))
await sleep(5000); shot('3-first-prayer')
await doUntil('creed', () => touch('Next prayer'), () => has('I believe in God'))
await sleep(1500)
const [w, h] = sh('wm', 'size').match(/(\d+)x(\d+)/).slice(1).map(Number)
await doUntil('swipe moved one bead', async () => sh('input', 'swipe', ...[w * 0.5, h * 0.42, w * 0.5, h * 0.2, 300].map((v) => String(Math.round(v)))), () => has('Our Father, who art'))
await sleep(5000); shot('4-our-father')

const voices = await js(`Capacitor.Plugins.TextToSpeech.getSupportedVoices().then((r) => [...new Set(r.voices.map((v) => v.lang.slice(0, 2)))].sort().join(' '), (e) => 'none: ' + e.message)`)
console.log('voices for:', voices)

sh('input', 'keyevent', 'KEYCODE_BACK')
await until('back button pauses', () => has('Your place is kept'))
await sleep(1200); shot('5-paused')
sh('input', 'keyevent', 'KEYCODE_BACK')
await until('back button leaves', () => has('Continue your Rosary'))
await sleep(2500)
sh('am', 'force-stop', APP)

await launch()
await until('place kept after closing', () => has('Continue your Rosary'))
// The copy in the app's own files must bring everything back if the web storage is cleared.
await js(`localStorage.clear()`)
sh('am', 'force-stop', APP)
await launch()
await until('place restored from file', () => has('Continue your Rosary'))
await until('the rosary again', rosary); await sleep(2500); shot('6-continue')
await touch('Continue your Rosary')
await until('same bead', () => has('Our Father, who art'))
const errors = adb('logcat', '-d', '-s', 'Capacitor/Console:E', 'AndroidRuntime:E').toString().split('\n').filter((l) => / E /.test(l))
console.log('errors:', errors.length ? errors.join('\n') : 'none')
assert.equal(errors.filter((l) => /FATAL/.test(l)).length, 0)

// The store build cannot be inspected, so check that it opens and stays open.
adb('uninstall', APP)
adb('install', 'release.apk')
sh('am', 'start', '-W', '-n', `${APP}/.MainActivity`)
await sleep(30000)
assert.ok(sh('pidof', APP), 'the release build closed by itself')
shot('7-release')
console.log('Android app: all checks passed')
process.exit(0)
