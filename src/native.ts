import { App } from '@capacitor/app'
import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core'
import { Haptics, ImpactStyle } from '@capacitor/haptics'
import { SplashScreen } from '@capacitor/splash-screen'
import { KeepAwake } from '@capacitor-community/keep-awake'
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem'
import { useStore } from './store'

/** What the Android and iOS apps do beyond the website. In a browser all of this falls back or does nothing. */
export const isNative = Capacitor.isNativePlatform()

/** The small tap felt when a bead passes. */
export function beadTap() {
  if (isNative) void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {})
  else navigator.vibrate?.(8)
}

export const keepAwake = (on: boolean) => void (on ? KeepAwake.keepAwake() : KeepAwake.allowSleep()).catch(() => {})

/** Before version 140 Android's web view cannot draw behind the system bars. They stay dark, so their icons stay light. */
const framed = Capacitor.getPlatform() === 'android' && Number(/Chrome\/(\d+)/.exec(navigator.userAgent)?.[1] ?? 0) < 140

export function systemBars(light: boolean) {
  if (isNative) void SystemBars.setStyle({ style: light && !framed ? SystemBarsStyle.Light : SystemBarsStyle.Dark }).catch(() => {})
}

// Phones may clear web storage when space runs low, so intentions and history are also kept in the app's own files.
const KEY = 'holy-rosary'
const file = { path: `${KEY}.json`, directory: Directory.Data, encoding: Encoding.UTF8 as const }

function back() {
  const s = useStore.getState()
  const dialogs = [...document.querySelectorAll('[role="dialog"]')]
  const top = dialogs[dialogs.length - 1]
  if (top && !(s.paused && dialogs.length === 1)) top.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
  else if (s.view === 'home' && location.hash.length > 1) location.hash = ''
  else if (s.view === 'home') void App.minimizeApp()
  else if (s.view === 'complete' || s.paused) s.exit()
  else if (s.pendingJump !== null) s.clearJump()
  else s.setPaused(true)
}

export async function startNative() {
  if (!isNative) return
  try {
    if (!localStorage.getItem(KEY)) {
      const { data } = await Filesystem.readFile(file)
      localStorage.setItem(KEY, data as string)
      await useStore.persist.rehydrate()
    }
  } catch { /* first launch: nothing saved yet */ }
  const save = () => {
    const data = localStorage.getItem(KEY)
    if (data) void Filesystem.writeFile({ ...file, data }).catch(() => {})
  }
  let timer = 0
  useStore.subscribe(() => { clearTimeout(timer); timer = window.setTimeout(save, 1500) })
  void App.addListener('backButton', back)
  void App.addListener('pause', () => {
    save()
    if (useStore.getState().view === 'session') useStore.getState().setPaused(true)
  })
}
export const hideSplash = () => { if (isNative) void SplashScreen.hide().catch(() => {}) }
