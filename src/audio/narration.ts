import { Capacitor } from '@capacitor/core'
import { TextToSpeech } from '@capacitor-community/text-to-speech'
import type { PrayerId, SetId } from '../engine/types'
import { PACKS, type LangCode } from '../locales'

/**
 * Narration. Recorded prayers are used when a language has them (see public/audio/narration/README.md);
 * otherwise the most natural voice installed on the device reads the text. When there is neither, the
 * caller still gets a pause of fitting length, so guided prayer keeps its rhythm.
 */
export interface Utterance { lang: LangCode; text: string; clip?: string }
type Manifest = Partial<Record<LangCode, Record<string, string>>>

let manifest: Manifest = {}
export const loadManifest = () =>
  fetch(`${import.meta.env.BASE_URL}audio/narration/manifest.json`).then((r) => r.json()).then((m: Manifest) => { manifest = m }).catch(() => {})

/** The phone apps speak through the system's own voices; Android's web view has none of its own. */
const native = Capacitor.isNativePlatform()
const speech = native || typeof speechSynthesis === 'undefined' ? null : speechSynthesis
type Voice = Pick<SpeechSynthesisVoice, 'name' | 'lang' | 'localService'>
let voices: Voice[] = []
const listeners = new Set<() => void>()
const refresh = () => { voices = speech?.getVoices() ?? []; listeners.forEach((l) => l()) }
if (speech) {
  refresh()
  speech.addEventListener?.('voiceschanged', refresh)
}
/** The system's speech engine takes a moment to wake, and voices may be installed while the app is open. */
async function findNativeVoices(tries = 8) {
  const found = await TextToSpeech.getSupportedVoices().then((r) => r.voices, () => [])
  if (found.length) { voices = found; listeners.forEach((l) => l()) }
  else if (tries) setTimeout(() => void findNativeVoices(tries - 1), 750)
}
if (native) {
  void findNativeVoices()
  document.addEventListener('visibilitychange', () => { if (!document.hidden) void findNativeVoices() })
}
export const onVoices = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }

export function voiceFor(lang: LangCode): Voice | null {
  const norm = (s: string) => s.replace('_', '-').toLowerCase()
  const score = (v: Voice) => (/natural|neural|premium|enhanced|siri/i.test(v.name) ? 4 : 0) + (/google/i.test(v.name) ? 2 : 0) + (v.localService && !navigator.onLine ? 8 : 0)
  for (const tag of PACKS[lang].speech) {
    const found = voices.filter((v) => norm(v.lang) === norm(tag) || norm(v.lang).startsWith(`${norm(tag)}-`)).sort((a, b) => score(b) - score(a))
    if (found.length) return found[0]
  }
  return null
}
export const canNarrate = (lang: LangCode) => !!voiceFor(lang) || Object.keys(manifest[lang] ?? {}).length > 0

/** Spoken text only: no versicle signs, and short enough pieces that no engine cuts off mid-prayer. */
function pieces(text: string): string[] {
  return text.replace(/[℣℟]\.\s*/g, '').split('\n').flatMap((l) => l.match(/[^.;:!?।]+[.;:!?।]*["”’»)]*\s*/g) ?? [l]).map((s) => s.trim()).filter(Boolean)
}
const readingTime = (text: string, rate: number) => 500 + (text.length * 72) / rate

export class Narrator {
  private queue: { lang: LangCode; text: string; clip?: string }[] = []
  private at = 0
  private token = 0
  private timer: number | undefined
  private audio: HTMLAudioElement | null = null
  /** Some browsers drop utterances that are garbage collected. */
  private alive = new Set<SpeechSynthesisUtterance>()
  private done: (() => void) | null = null
  volume = 1
  rate = 1
  /** Keep the rhythm of the prayer without speaking. */
  muted = false

  play(items: Utterance[], onEnd: () => void) {
    this.stop()
    this.queue = items.flatMap((u) => {
      const file = u.clip && manifest[u.lang]?.[u.clip]
      return file ? [{ lang: u.lang, text: u.text, clip: file }] : pieces(u.text).map((text) => ({ lang: u.lang, text }))
    })
    this.at = 0
    this.done = onEnd
    this.run()
  }
  /** Pauses at the current phrase; resume() starts that phrase again. */
  pause() { this.halt() }
  resume() { if (this.done) this.run() }
  stop() { this.halt(); this.queue = []; this.done = null }

  private halt() {
    this.token++
    clearTimeout(this.timer)
    this.audio?.pause()
    this.audio = null
    speech?.cancel()
    if (native) void TextToSpeech.stop().catch(() => {})
  }
  private run() {
    const token = ++this.token
    const item = this.queue[this.at]
    if (!item) {
      const d = this.done
      this.done = null
      d?.()
      return
    }
    let settled = false
    const next = () => {
      if (settled || token !== this.token) return
      settled = true
      clearTimeout(this.timer)
      this.at++
      this.run()
    }
    const wait = () => { this.timer = window.setTimeout(next, readingTime(item.text, this.rate)) }
    if (this.muted) return wait()
    if (item.clip) {
      const a = new Audio(`${import.meta.env.BASE_URL}audio/narration/${item.clip}`)
      this.audio = a
      a.volume = this.volume
      a.playbackRate = this.rate
      a.onended = next
      a.play().catch(wait)
      return
    }
    const voice = voiceFor(item.lang)
    if (!voice) return wait()
    // If the engine never reports back, carry on after a generous interval.
    const guard = () => { this.timer = window.setTimeout(next, readingTime(item.text, this.rate) * 2.5 + 6000) }
    const failed = () => { if (token === this.token) { clearTimeout(this.timer); wait() } }
    if (native) {
      TextToSpeech.speak({ text: item.text, lang: voice.lang, rate: this.rate, pitch: 0.92, volume: this.volume }).then(next, failed)
      return guard()
    }
    if (!speech) return wait()
    const u = new SpeechSynthesisUtterance(item.text)
    this.alive.clear()
    this.alive.add(u)
    u.voice = voice as SpeechSynthesisVoice
    u.lang = voice.lang
    u.rate = this.rate
    u.pitch = 0.92
    u.volume = this.volume
    u.onend = next
    u.onerror = failed
    speech.speak(u)
    guard()
  }
}

export const prayerClip = (p: PrayerId) => p
export const mysteryClip = (set: SetId, i: number) => `${set}-${i + 1}`
