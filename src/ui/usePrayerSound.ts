import { useEffect, useRef } from 'react'
import { beadTick, bell } from '../audio/ambience'
import { Narrator, mysteryClip, prayerClip, type Utterance } from '../audio/narration'
import type { Step } from '../engine/sequence'
import type { SetId } from '../engine/types'
import { PACKS, mysteryPassage, type LangCode } from '../locales'
import { useStore } from '../store'

export function wordsFor(step: Step, set: SetId, lang: LangCode): Utterance[] {
  if (step.kind === 'mystery') {
    const [title, , meditation] = PACKS[lang].mysteries[set][step.decade!]
    const clip = mysteryClip(set, step.decade!)
    return [{ lang, clip, text: `${title}.\n${mysteryPassage(lang, set, step.decade!).text}\n${meditation}` }]
  }
  return [{ lang, clip: prayerClip(step.prayer!), text: PACKS[lang].prayers[step.prayer!].text }]
}

/** Narration, automatic progress, bells and the tick of the beads for the current step. */
export function usePrayerSound(step: Step, index: number, active: boolean) {
  const narrator = useRef<Narrator | null>(null)
  narrator.current ??= new Narrator()
  const { session, paused, next } = useStore()
  const s = useStore((st) => st.settings)
  const silent = session?.mode === 'silent'
  const auto = !!session?.auto && !silent
  const listening = s.narration && !silent
  const run = active && (auto || listening)
  const n = narrator.current
  n.volume = listening ? s.voiceVolume : 0
  n.rate = s.rate
  n.muted = !listening
  const pausedRef = useRef(paused)
  pausedRef.current = paused
  const after = useRef<number | undefined>(undefined)
  const set = session?.set
  // In meditation the silence is kept by the timer on screen, which moves on by itself.
  const holds = step.kind === 'mystery' && session?.mode === 'meditation'

  useEffect(() => {
    if (!run || !set) { n.stop(); return }
    const finish = () => {
      if (!auto || holds) return
      const go = () => {
        if (pausedRef.current) after.current = window.setTimeout(go, 400)
        else if (useStore.getState().session?.index === index) next()
      }
      after.current = window.setTimeout(go, step.kind === 'mystery' ? 4500 : 900)
    }
    // Let the bead settle before the words begin.
    const start = window.setTimeout(() => {
      n.play(wordsFor(step, set, s.lang), finish)
      if (pausedRef.current) n.pause()
    }, 650)
    return () => { clearTimeout(start); clearTimeout(after.current); n.stop() }
  }, [run, auto, listening, index, s.lang, set, step, n, next, holds])

  useEffect(() => {
    if (paused) n.pause()
    else n.resume()
  }, [paused, n])

  const last = useRef(index)
  useEffect(() => {
    if (last.current === index) return
    const forward = index > last.current
    last.current = index
    if (silent || !s.effects) return
    const hard = s.material !== 'wood' && s.material !== 'rosewood'
    if (forward && step.kind === 'mystery') bell(s.effectsVolume)
    else if (forward && step.section === 'decade' && step.prayer === 'gloryBe') bell(s.effectsVolume * 0.55, 1, 392)
    else beadTick(s.effectsVolume, hard)
  }, [index, step, silent, s.effects, s.effectsVolume, s.material])
}
