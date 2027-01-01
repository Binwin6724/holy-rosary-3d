import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Capacitor } from '@capacitor/core'
import { useStore } from './store'
import { mergeDiaries, readDiary, writeDiary, type Diary } from './store/diary'

/**
 * Keeps the diary in the person's own Google Drive, in the folder that only this app can open.
 * There is no server: the browser speaks to Google directly. The copy on the device always comes first.
 */
const CLIENT = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined
const SCOPE = 'https://www.googleapis.com/auth/drive.appdata'
const API = 'https://www.googleapis.com/drive/v3'
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3/files'
const FILE = 'diary.json'
/** Google refuses its web sign-in inside apps, so for now this is for the website. */
export const cloudAvailable = !!CLIENT && !Capacitor.isNativePlatform()

interface Cloud { on: boolean; email: string | null; /** Changes that Google does not have yet */ dirty: boolean; busy: boolean; failed: boolean }
export const useCloud = create<Cloud>()(persist((): Cloud => ({ on: false, email: null, dirty: false, busy: false, failed: false }), {
  name: 'holy-rosary-google', partialize: ({ on, email, dirty }) => ({ on, email, dirty }) as Cloud,
}))

interface TokenReply { access_token?: string; expires_in?: number | string; scope?: string; error?: string }
interface OAuth {
  initTokenClient: (o: { client_id: string; scope: string; callback: (r: TokenReply) => void; error_callback: (e: { type: string }) => void }) => { requestAccessToken: (o: { prompt?: string; login_hint?: string }) => void }
  revoke: (token: string, done?: () => void) => void
}
const oauth = () => (window as unknown as { google?: { accounts?: { oauth2?: OAuth } } }).google?.accounts?.oauth2

// Google's pass lasts an hour. It is kept for this tab only.
const PASS = 'holy-rosary-pass'
let pass: { value: string; until: number } | null = null
const setPass = (p: typeof pass) => {
  pass = p
  try { if (p) sessionStorage.setItem(PASS, JSON.stringify(p)); else sessionStorage.removeItem(PASS) } catch { /* private window */ }
}
const valid = () => !!pass && pass.until > Date.now()

let script: Promise<void> | null = null
/** Loaded with the diary page, since browsers only allow the sign-in window straight after a touch. */
export function loadGoogle() {
  return (script ??= new Promise<void>((ok, no) => {
    if (oauth()) return ok()
    const el = document.createElement('script')
    el.src = 'https://accounts.google.com/gsi/client'
    el.async = true
    el.onload = () => ok()
    el.onerror = () => { script = null; el.remove(); no(new Error('Google could not be reached')) }
    document.head.append(el)
  }))
}

async function askPass(prompt: string, hint?: string | null) {
  await loadGoogle()
  const r = await new Promise<TokenReply>((ok, no) => {
    oauth()!.initTokenClient({ client_id: CLIENT!, scope: SCOPE, callback: ok, error_callback: (e) => no(new Error(e.type)) })
      .requestAccessToken({ prompt, ...(hint ? { login_hint: hint } : {}) })
  })
  if (!r.access_token || !r.scope?.includes(SCOPE)) throw new Error(r.error ?? 'Not allowed')
  setPass({ value: r.access_token, until: Date.now() + (Number(r.expires_in) - 60) * 1000 })
}

async function call(url: string, init: RequestInit = {}) {
  const r = await fetch(url, { ...init, headers: { ...init.headers, Authorization: `Bearer ${pass!.value}` } })
  if (r.status === 401) setPass(null)
  if (!r.ok) throw new Error(`Google Drive answered ${r.status}`)
  return r
}
const find = async () => (await (await call(`${API}/files?spaces=appDataFolder&orderBy=createdTime&fields=files(id)&q=${encodeURIComponent(`name='${FILE}'`)}`)).json()).files as { id: string }[]
const whose = async (): Promise<string | null> => (await (await call(`${API}/about?fields=user(emailAddress)`)).json()).user?.emailAddress ?? null
async function upload(id: string | undefined, body: string) {
  if (id) { await call(`${UPLOAD}/${id}?uploadType=media`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body }); return }
  const edge = 'rosary-diary-part'
  const meta = JSON.stringify({ name: FILE, parents: ['appDataFolder'], mimeType: 'application/json' })
  await call(`${UPLOAD}?uploadType=multipart`, {
    method: 'POST', headers: { 'Content-Type': `multipart/related; boundary=${edge}` },
    body: `--${edge}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${edge}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${edge}--`,
  })
}

const local = (): Diary => { const { history, intentions, deleted } = useStore.getState(); return { history, intentions, deleted } }
let applying = false
function apply(d: Diary) {
  applying = true
  useStore.setState((s) => ({
    ...d, session: s.session?.intentionId && !d.intentions.some((i) => i.id === s.session!.intentionId) ? { ...s.session, intentionId: null, opened: true } : s.session,
  }))
  applying = false
}

async function exchange() {
  for (;;) {
    const files = await find()
    const copies = await Promise.all(files.map(async (f) => (await call(`${API}/files/${f.id}?alt=media`)).text()))
    // Read the device last: prayer may have gone on while Google was answering.
    const all = copies.map(readDiary).reduce(mergeDiaries, local())
    const text = writeDiary(all)
    if (text !== writeDiary(local())) apply(all)
    if (copies[0] !== text) await upload(files[0]?.id, text)
    // Two devices may both have made the first copy.
    for (const f of files.slice(1)) await call(`${API}/files/${f.id}`, { method: 'DELETE' })
    if (writeDiary(local()) === text) break
  }
}

let running: Promise<boolean> | null = null
/** Brings this device and Google Drive to the same diary. Does nothing without a valid pass. */
export function sync(): Promise<boolean> {
  if (running) return running
  if (!useCloud.getState().on || !valid()) return Promise.resolve(false)
  useCloud.setState({ busy: true })
  running = exchange()
    .then(() => { useCloud.setState({ busy: false, failed: false, dirty: false }); return true })
    .catch((e) => { console.warn(e); useCloud.setState({ busy: false, failed: true }); return false })
    .finally(() => { running = null })
  return running
}

/** Must be called straight from a touch, since Google may open its window. */
export async function signIn() {
  useCloud.setState({ busy: true, failed: false })
  try {
    await askPass('select_account')
    useCloud.setState({ email: await whose(), on: true, dirty: true })
  } catch (e) {
    console.warn(e)
    setPass(null)
    // Closing the window is a choice, not a failure.
    useCloud.setState({ busy: false, failed: (e as Error).message !== 'popup_closed' })
    return
  }
  await sync()
}

/** Like sync, but first renews the pass if it has run out. Call it straight from a touch. */
export async function syncNow(): Promise<boolean> {
  const { on, email } = useCloud.getState()
  if (!on) return false
  if (!valid()) {
    useCloud.setState({ busy: true })
    try {
      await askPass('', email)
      // Never mix two people's diaries.
      if (email && (await whose()) !== email) throw new Error('Another account')
    } catch (e) { console.warn(e); setPass(null); useCloud.setState({ busy: false, failed: true }); return false }
  }
  return sync()
}

const leave = () => { setPass(null); useCloud.setState({ on: false, email: null, dirty: false, busy: false, failed: false }) }
/** Signs out. The diary is taken off this device only once Google surely has all of it. */
export async function signOut(removeLocal: boolean) {
  if (removeLocal) {
    if (!(await syncNow())) return
    apply({ history: [], intentions: [], deleted: {} })
  }
  leave()
}
/** Removes the copy in Google Drive and signs out. The diary on this device stays. */
export async function deleteCloud() {
  useCloud.setState({ busy: true })
  try {
    if (!valid()) { await askPass('', useCloud.getState().email); if ((await whose()) !== useCloud.getState().email) throw new Error('Another account') }
    await running
    for (const f of await find()) await call(`${API}/files/${f.id}`, { method: 'DELETE' })
    oauth()?.revoke(pass!.value)
    leave()
  } catch (e) { console.warn(e); useCloud.setState({ busy: false, failed: true }) }
}

export function startCloud() {
  if (!cloudAvailable) return
  try { pass = JSON.parse(sessionStorage.getItem(PASS) ?? 'null') } catch { /* none */ }
  let timer = 0
  useStore.subscribe((s, p) => {
    if (applying || !useCloud.getState().on || (s.history === p.history && s.intentions === p.intentions)) return
    useCloud.setState({ dirty: true })
    clearTimeout(timer)
    timer = window.setTimeout(() => void sync(), 1200)
  })
  window.addEventListener('online', () => void sync())
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') void sync() })
  void sync()
}
