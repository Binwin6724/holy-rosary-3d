import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { ModeId, SetId } from '../engine/types'
import { sequenceFor, type Step } from '../engine/sequence'
import { detectLang, type LangCode } from '../locales/codes'
import { newestFirst, offered } from './diary'

export type MaterialId = 'wood' | 'rosewood' | 'onyx' | 'pearl' | 'crystal' | 'silver'
export type EnvironmentId = 'church' | 'chapel' | 'table' | 'cross' | 'sunrise' | 'minimal'
export type ThemeId = 'dark' | 'light' | 'system'
export type QualityId = 'auto' | 'high' | 'medium' | 'low'
export const MATERIAL_IDS: MaterialId[] = ['wood', 'rosewood', 'onyx', 'pearl', 'crystal', 'silver']
export const ENVIRONMENT_IDS: EnvironmentId[] = ['church', 'chapel', 'table', 'cross', 'sunrise', 'minimal']

export interface Settings {
  lang: LangCode
  secondLang: LangCode | null
  material: MaterialId
  favorites: MaterialId[]
  environment: EnvironmentId
  theme: ThemeId
  textScale: number
  showText: boolean
  expanded: boolean
  narration: boolean
  voiceVolume: number
  rate: number
  music: boolean
  musicVolume: number
  effects: boolean
  effectsVolume: number
  quality: QualityId
  reducedMotion: boolean
  tracking: boolean
  reflectSeconds: number
}

export interface Session {
  set: SetId
  mode: ModeId
  decade: number
  intentionId: string | null
  index: number
  /** Milliseconds actually spent in prayer, excluding pauses. */
  elapsed: number
  auto: boolean
  /** The intention has been shown and the first prayer begun. */
  opened: boolean
}
/** `prayed` counts only what the diary does not show; see `offered`. */
export interface Intention { id: string; text: string; createdAt: number; prayed: number; updated?: number }
export interface Completed { id: string; at: number; set: SetId; mode: ModeId; decade: number; minutes: number | null; intention: string | null; intentionId?: string | null; note?: string; updated?: number }
/** What can be written by hand about a Rosary. */
export type Entry = Pick<Completed, 'at' | 'set' | 'mode' | 'decade' | 'minutes' | 'intention' | 'intentionId' | 'note'>

export type View = 'home' | 'session' | 'complete'

interface State {
  settings: Settings
  session: Session | null
  intentions: Intention[]
  history: Completed[]
  deleted: Record<string, number>
  view: View
  paused: boolean
  /** Step waiting for confirmation after a distant bead was touched. */
  pendingJump: number | null

  set: (patch: Partial<Settings>) => void
  toggleFavorite: (m: MaterialId) => void
  begin: (o: Pick<Session, 'set' | 'mode' | 'decade' | 'intentionId'>) => void
  resumeSession: () => void
  open: () => void
  next: () => boolean
  prev: () => boolean
  goTo: (index: number) => void
  touchBead: (index: number) => void
  clearJump: () => void
  setPaused: (p: boolean) => void
  setAuto: (a: boolean) => void
  tick: (ms: number) => void
  restart: () => void
  exit: () => void
  addIntention: (text: string) => string
  editIntention: (id: string, text: string) => void
  deleteIntention: (id: string) => void
  saveEntry: (entry: Entry, id?: string) => void
  deleteHistory: (id: string) => void
  clearHistory: () => void
}

/** Quiet interval between moves so a key press or swipe can never skip a bead. */
export const MOVE_COOLDOWN = 420
let lastMove = 0
const cooled = () => {
  const now = Date.now()
  if (now - lastMove < MOVE_COOLDOWN) return false
  lastMove = now
  return true
}
export const resetCooldown = () => { lastMove = 0 }

const id = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`)
const prefersReduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

export const stepsOf = (s: Session): Step[] => sequenceFor(s.mode, s.decade)

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      settings: {
        lang: detectLang(), secondLang: null, material: 'wood', favorites: [], environment: 'church', theme: 'dark',
        textScale: 1, showText: true, expanded: false, narration: false, voiceVolume: 0.9, rate: 0.9, music: false,
        musicVolume: 0.35, effects: true, effectsVolume: 0.5, quality: 'auto', reducedMotion: prefersReduced(),
        tracking: true, reflectSeconds: 60,
      },
      session: null,
      intentions: [],
      history: [],
      deleted: {},
      view: 'home',
      paused: false,
      pendingJump: null,

      set: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      toggleFavorite: (m) => set((s) => {
        const f = s.settings.favorites
        return { settings: { ...s.settings, favorites: f.includes(m) ? f.filter((x) => x !== m) : [...f, m] } }
      }),

      begin: (o) => {
        resetCooldown()
        set({
          session: { ...o, index: 0, elapsed: 0, auto: o.mode === 'guided', opened: !o.intentionId },
          view: 'session', paused: false, pendingJump: null,
        })
      },
      resumeSession: () => get().session && set({ view: 'session', paused: false, pendingJump: null }),
      open: () => set((s) => (s.session ? { session: { ...s.session, opened: true } } : s)),

      next: () => {
        const { session, paused, history, settings, intentions } = get()
        if (!session || paused || !cooled()) return false
        if (!session.opened) { get().open(); return true }
        if (session.index < stepsOf(session).length - 1) {
          set({ session: { ...session, index: session.index + 1 }, pendingJump: null })
          return true
        }
        const intention = intentions.find((i) => i.id === session.intentionId)
        const entry: Completed = {
          id: id(), at: Date.now(), set: session.set, mode: session.mode, decade: session.decade,
          minutes: Math.max(1, Math.round(session.elapsed / 60000)), intention: intention?.text ?? null, intentionId: intention?.id ?? null, updated: Date.now(),
        }
        set({
          view: 'complete', session: null, pendingJump: null,
          history: settings.tracking ? [entry, ...history] : history,
          intentions: intentions.map((i) => (i.id === session.intentionId && !settings.tracking ? { ...i, prayed: i.prayed + 1, updated: Date.now() } : i)),
        })
        return true
      },
      prev: () => {
        const { session, paused } = get()
        if (!session || paused || session.index === 0 || !cooled()) return false
        set({ session: { ...session, index: session.index - 1 }, pendingJump: null })
        return true
      },
      goTo: (index) => set((s) => (s.session
        ? { session: { ...s.session, opened: true, index: Math.min(Math.max(index, 0), stepsOf(s.session).length - 1) }, pendingJump: null }
        : s)),
      touchBead: (index) => {
        const { session, paused } = get()
        if (!session || paused || !session.opened) return
        if (index === session.index) return
        if (index === session.index + 1) get().next()
        else if (index === session.index - 1) get().prev()
        else set({ pendingJump: index })
      },
      clearJump: () => set({ pendingJump: null }),
      setPaused: (paused) => set({ paused }),
      setAuto: (auto) => set((s) => (s.session ? { session: { ...s.session, auto } } : s)),
      tick: (ms) => set((s) => (s.session ? { session: { ...s.session, elapsed: s.session.elapsed + ms } } : s)),
      restart: () => {
        const { session } = get()
        if (session) get().begin(session)
      },
      exit: () => set({ view: 'home', paused: false, pendingJump: null }),

      addIntention: (text) => {
        const item: Intention = { id: id(), text: text.trim(), createdAt: Date.now(), prayed: 0 }
        set((s) => ({ intentions: [item, ...s.intentions] }))
        return item.id
      },
      editIntention: (iid, text) => set((s) => ({ intentions: s.intentions.map((i) => (i.id === iid ? { ...i, text: text.trim(), updated: Date.now() } : i)) })),
      deleteIntention: (iid) => set((s) => ({
        intentions: s.intentions.filter((i) => i.id !== iid), deleted: { ...s.deleted, [iid]: Date.now() },
        session: s.session?.intentionId === iid ? { ...s.session, intentionId: null, opened: true } : s.session,
      })),
      saveEntry: (entry, eid) => set((s) => {
        const now = Date.now()
        return { history: newestFirst(eid ? s.history.map((h) => (h.id === eid ? { ...h, ...entry, updated: now } : h)) : [{ id: id(), ...entry, updated: now }, ...s.history]) }
      }),
      deleteHistory: (hid) => set((s) => ({ history: s.history.filter((h) => h.id !== hid), deleted: { ...s.deleted, [hid]: Date.now() } })),
      // The days are forgotten, but not how many Rosaries were offered for each intention.
      clearHistory: () => set((s) => {
        const now = Date.now()
        return {
          history: [], deleted: { ...s.deleted, ...Object.fromEntries(s.history.map((h) => [h.id, now])) },
          intentions: s.intentions.map((i) => { const n = offered(i, s.history); return n === i.prayed ? i : { ...i, prayed: n, updated: now } }),
        }
      }),
    }),
    {
      name: 'holy-rosary',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ settings: s.settings, session: s.session, intentions: s.intentions, history: s.history, deleted: s.deleted }),
      merge: (saved, current) => {
        const p = (saved ?? {}) as Partial<State>
        return { ...current, ...p, settings: { ...current.settings, ...p.settings } }
      },
    },
  ),
)
