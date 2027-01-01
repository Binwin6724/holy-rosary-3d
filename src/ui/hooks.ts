import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { canNarrate, onVoices } from '../audio/narration'
import type { LangCode } from '../locales'
import { isNative, keepAwake } from '../native'

export function useMedia(q: string) {
  return useSyncExternalStore(
    (cb) => { const m = matchMedia(q); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb) },
    () => matchMedia(q).matches,
  )
}

export type Page = 'today' | 'rosary' | 'diary'
const page = (): Page => (location.hash === '#rosary' ? 'rosary' : location.hash === '#diary' ? 'diary' : 'today')
/** The page in the address, so the back button and bookmarks work. */
export const usePage = () => useSyncExternalStore((cb) => { window.addEventListener('hashchange', cb); return () => window.removeEventListener('hashchange', cb) }, page)

export const useVoiceAvailable = (lang: LangCode) => useSyncExternalStore(onVoices, () => canNarrate(lang))

/** True after a few seconds without pointer, touch or key activity. */
export function useIdle(ms: number, enabled: boolean) {
  const [idle, setIdle] = useState(false)
  useEffect(() => {
    if (!enabled) { setIdle(false); return }
    let t = 0
    const wake = () => { setIdle(false); clearTimeout(t); t = window.setTimeout(() => setIdle(true), ms) }
    wake()
    const on = ['pointermove', 'pointerdown', 'focusin'] as const
    on.forEach((e) => window.addEventListener(e, wake))
    return () => { clearTimeout(t); on.forEach((e) => window.removeEventListener(e, wake)) }
  }, [ms, enabled])
  return idle
}

interface InstallEvent extends Event { prompt: () => Promise<void> }
let deferred: InstallEvent | null = null
const waiting = new Set<() => void>()
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e as InstallEvent; waiting.forEach((f) => f()) })
  window.addEventListener('appinstalled', () => { deferred = null; waiting.forEach((f) => f()) })
}
export function useInstall() {
  const ready = useSyncExternalStore((cb) => { waiting.add(cb); return () => { waiting.delete(cb) } }, () => !!deferred)
  return ready ? () => void deferred?.prompt() : null
}

/** Keeps the screen on while praying, where the browser allows it. */
export function useWakeLock(on: boolean) {
  const lock = useRef<WakeLockSentinel | null>(null)
  useEffect(() => {
    if (!on) return
    if (isNative) { keepAwake(true); return () => keepAwake(false) }
    if (!('wakeLock' in navigator)) return
    let live = true
    const ask = () => {
      if (document.visibilityState !== 'visible') return
      navigator.wakeLock.request('screen').then((l) => { if (live) lock.current = l; else void l.release() }).catch(() => {})
    }
    ask()
    document.addEventListener('visibilitychange', ask)
    return () => { live = false; document.removeEventListener('visibilitychange', ask); void lock.current?.release(); lock.current = null }
  }, [on])
}
