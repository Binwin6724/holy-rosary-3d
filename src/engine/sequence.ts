import { FOCUS_CENTER_END, FOCUS_CRUCIFIX_END, hailMaryNode, ourFatherNode } from './rosary'
import type { PrayerId } from './types'

export type Section = 'opening' | 'decade' | 'closing'
export type Virtue = 'faith' | 'hope' | 'charity'

export interface Step {
  kind: 'mystery' | 'prayer'
  prayer?: PrayerId
  /** Position in the hand, see engine/rosary.ts */
  focus: number
  section: Section
  /** 0–4 while section is "decade" */
  decade?: number
  /** 1–10 for the Hail Marys of a decade, 1–3 for the opening ones */
  count?: number
  virtue?: Virtue
}

const VIRTUES: Virtue[] = ['faith', 'hope', 'charity']

function decadeSteps(d: number): Step[] {
  const base = { section: 'decade' as const, decade: d }
  const large = ourFatherNode(d)
  const chain = hailMaryNode(d, 9) + 0.5
  return [
    { ...base, kind: 'mystery', focus: large },
    { ...base, kind: 'prayer', prayer: 'ourFather', focus: large },
    ...Array.from({ length: 10 }, (_, i): Step => ({
      ...base, kind: 'prayer', prayer: 'hailMary', focus: hailMaryNode(d, i), count: i + 1,
    })),
    { ...base, kind: 'prayer', prayer: 'gloryBe', focus: chain },
    { ...base, kind: 'prayer', prayer: 'fatima', focus: chain },
  ]
}

/** The complete Rosary: opening prayers, five decades, closing prayers. */
export function fullRosary(): Step[] {
  const opening = { kind: 'prayer' as const, section: 'opening' as const }
  const closing = { kind: 'prayer' as const, section: 'closing' as const }
  return [
    { ...opening, prayer: 'sign', focus: 0 },
    { ...opening, prayer: 'creed', focus: 0 },
    { ...opening, prayer: 'ourFather', focus: 1 },
    ...VIRTUES.map((virtue, i): Step => ({ ...opening, prayer: 'hailMary', focus: 2 + i, count: i + 1, virtue })),
    { ...opening, prayer: 'gloryBe', focus: 4.5 },
    ...[0, 1, 2, 3, 4].flatMap(decadeSteps),
    { ...closing, prayer: 'salve', focus: FOCUS_CENTER_END },
    { ...closing, prayer: 'concluding', focus: FOCUS_CRUCIFIX_END },
    { ...closing, prayer: 'sign', focus: FOCUS_CRUCIFIX_END },
  ]
}

/** One decade on its own, framed by the Sign of the Cross. */
export function singleDecade(decade: number): Step[] {
  return [
    { kind: 'prayer', prayer: 'sign', focus: 0, section: 'opening' },
    ...decadeSteps(decade),
    { kind: 'prayer', prayer: 'sign', focus: FOCUS_CRUCIFIX_END, section: 'closing' },
  ]
}

const FULL = fullRosary()
const SINGLES = [0, 1, 2, 3, 4].map(singleDecade)
export const sequenceFor = (mode: string, decade: number): Step[] => (mode === 'single' ? SINGLES[decade] ?? SINGLES[0] : FULL)

/** Finds the step to move to when a physical bead is touched, preferring the one closest to where we are. */
export function stepForNode(steps: Step[], node: number, from: number): number | null {
  const matches = steps
    .map((s, i) => ({ s, i }))
    .filter(({ s }) => {
      if (node === 0) return s.focus === 0 || s.focus === FOCUS_CRUCIFIX_END
      if (node === 6) return s.focus === FOCUS_CENTER_END
      return s.focus === node
    })
    .map(({ i }) => i)
  if (!matches.length) return null
  return matches.reduce((a, b) => (Math.abs(b - from) < Math.abs(a - from) ? b : a))
}
