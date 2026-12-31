// Makes the Google Play graphics in store/play from the running app.
//   npm run dev -- --port 5178      then      node scripts/store-assets.mjs path/to/msedge-or-chrome
import { spawn } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const APP = 'http://localhost:5178/', OUT = 'store/play/'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const browser = spawn(process.argv[2], ['--headless=new', '--remote-debugging-port=9445', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'store-'))}`, '--no-first-run', APP], { stdio: 'ignore' })
let page
for (let i = 0; i < 40 && !page; i++) { await sleep(500); page = await fetch('http://127.0.0.1:9445/json').then((r) => r.json()).then((l) => l.find((p) => p.type === 'page' && p.url.startsWith(APP))).catch(() => null) }
const ws = new WebSocket(page.webSocketDebuggerUrl)
await new Promise((r) => { ws.onopen = r })
let seq = 0
const open = new Map()
ws.onmessage = (e) => { const m = JSON.parse(e.data); open.get(m.id)?.(m); open.delete(m.id) }
const cmd = (method, params = {}) => new Promise((r) => { open.set(++seq, r); ws.send(JSON.stringify({ id: seq, method, params })) })
const js = async (expression) => { const m = await cmd('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (m.result.exceptionDetails) throw new Error(JSON.stringify(m.result.exceptionDetails)); return m.result.result.value }
const size = (width, height, deviceScaleFactor, mobile) => cmd('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor, mobile })
const shot = async () => (await cmd('Page.captureScreenshot', { format: 'png' })).result.data
const click = (label) => js(`(() => { const b = [...document.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') ?? b.innerText).trim().startsWith(${JSON.stringify(label)})); if (!b) throw new Error('No button ${label}'); b.click() })()`)

await cmd('Page.enable')
await cmd('Emulation.setScrollbarsHidden', { hidden: true })
await cmd('Emulation.setTouchEmulationEnabled', { enabled: true })
await size(400, 800, 2.1, true)
await sleep(4000)

/** Opens the app with the given settings, optionally at a prayer. */
async function scene({ settings = {}, at, history = [], intentions = [], wait = 4500 }) {
  await js(`(async () => {
    const { sequenceFor } = await import('/src/engine/sequence.ts')
    const { useStore } = await import('/src/store/index.ts')
    const steps = sequenceFor('traditional', 0)
    const find = ${at ?? '() => false'}
    const session = ${at ? `{ set: 'joyful', mode: 'traditional', decade: 0, intentionId: null, index: steps.findIndex(find), elapsed: 0, auto: false, opened: true }` : 'null'}
    const base = useStore.getInitialState().settings
    useStore.setState({ settings: { ...base, lang: 'en', quality: 'high', effects: false, ...${JSON.stringify(settings)} }, session, history: ${JSON.stringify(history)}, intentions: ${JSON.stringify(intentions)}, view: session ? 'session' : 'home', paused: false })
  })()`)
  await sleep(wait)
}
const day = 86400000, now = Date.now()
const screens = []
const add = async (title, sub) => screens.push({ title, sub, img: await shot() })

await scene({ at: `(s) => s.decade === 0 && s.prayer === 'hailMary' && s.count === 4` })
await add('One bead, one prayer', 'Swipe up and the rosary moves through your fingers')
await scene({ at: `(s) => s.kind === 'mystery' && s.decade === 0` })
await add('Meditate on each mystery', 'Sacred art, Scripture and quiet time for all twenty')
await scene({ settings: { lang: 'ml', secondLang: 'en', material: 'rosewood' }, at: `(s) => s.decade === 1 && s.prayer === 'ourFather'` })
await add('Nine languages', 'Malayalam, Tamil, Hindi, Latin and more, side by side')
await scene({})
await add('Today’s mysteries', 'Chosen for you each day, with a verse to begin')
await click('Start the Rosary'); await sleep(1500)
await add('Pray your own way', 'At your pace, guided aloud, in silence or one decade')
await js(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))`)
await scene({ settings: { material: 'crystal', environment: 'sunrise' }, at: `(s) => s.decade === 2 && s.prayer === 'hailMary' && s.count === 7` })
await add('Your rosary, your place', 'Six rosaries, from olive wood to crystal, in six settings')
const sets = ['glorious', 'joyful', 'sorrowful', 'glorious', 'luminous', 'sorrowful', 'joyful']
await scene({ wait: 3000, history: sets.map((set, i) => ({ id: String(i), at: now - (i + (i > 4 ? 2 : 0)) * day, set, mode: 'traditional', decade: 0, minutes: 18 + ((i * 3) % 6), intention: i === 1 ? 'For my family' : null })) })
await js(`document.querySelector('#journal').scrollIntoView(); 1`); await sleep(2500)
await add('Keep a prayer journal', 'Private on your phone, with no account and no ads')

// Frame the screens, using the app's own fonts.
await size(1080, 1920, 1, false)
const blank = (html) => js(`(async () => { document.querySelector('#frame')?.remove(); const d = document.createElement('div'); d.id = 'frame'; d.style.cssText = 'position:fixed;inset:0;z-index:9999;overflow:hidden;background:radial-gradient(circle at 50% 30%,#3d2c1d,#17120e 70%);color:#f4ebdb;text-align:center'; d.innerHTML = ${JSON.stringify(html)}; document.body.append(d); await document.fonts.ready; await Promise.all([...d.querySelectorAll('img')].map((i) => i.decode())) })()`)
for (const [i, s] of screens.entries()) {
  await blank(`<h1 style="font:500 92px/1.05 'EB Garamond';padding:96px 40px 0">${s.title}</h1><p style="font:400 42px/1.3 'Alegreya Sans';color:#c9baa1;padding:20px 90px 0">${s.sub}</p><img style="position:absolute;left:120px;top:400px;width:840px;border-radius:56px;box-shadow:0 0 0 10px #0b0806,0 0 0 12px #5b4630,0 40px 90px #000" src="data:image/png;base64,${s.img}">`)
  await sleep(400)
  writeFileSync(`${OUT}screenshot-${i + 1}.png`, Buffer.from(await shot(), 'base64'))
}
await js(`document.querySelector('#frame').remove()`)
// Banner: the rosary stands right of the centre of a wider picture, cropped to 1024 x 500.
await size(1500, 500, 1, false)
await scene({ settings: { showText: false }, at: `(s) => s.prayer === 'sign'` })
await js(`document.querySelector('main').style.visibility = 'hidden'`)
await sleep(300)
const hero = await shot()
await js(`document.querySelector('main').style.visibility = ''`)
await size(1024, 500, 1, false)
await blank(`<img style="position:absolute;left:0;top:0;height:500px;max-width:none" src="data:image/png;base64,${hero}"><div style="position:absolute;inset:0;background:linear-gradient(90deg,#17120ee6 20%,#17120e00 65%)"></div><div style="position:absolute;left:64px;top:150px;text-align:left"><h1 style="font:500 92px/1 'EB Garamond'">Holy Rosary</h1><p style="font:400 32px/1.35 'Alegreya Sans';color:#dcb26a;margin-top:20px">Pray it bead by bead,<br>in nine languages.</p></div>`)
await sleep(300)
writeFileSync(`${OUT}feature-graphic.png`, Buffer.from(await shot(), 'base64'))
await size(512, 512, 1, false)
const icon = readFileSync('public/icons/icon.svg', 'utf8').replace(/rx="22"/, '')
await blank(`<div style="width:512px;height:512px">${icon}</div>`)
await sleep(300)
writeFileSync(`${OUT}icon-512.png`, Buffer.from(await shot(), 'base64'))
await cmd('Browser.close')
browser.kill()
