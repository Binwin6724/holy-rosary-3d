import { beforeEach, describe, expect, it } from 'vitest'
import { BEAD_COUNT, LAST_BEAD, NODE_KINDS, focusToNode } from '../src/engine/rosary'
import { fullRosary, singleDecade, stepForNode } from '../src/engine/sequence'
import { mysteriesForDay, monthGrid, streak } from '../src/engine/calendar'
import { LANGS, PACKS, dailyPassage, mysteryPassage } from '../src/locales'
import { SET_IDS } from '../src/engine/types'
import { mergeDiaries, offered, readDiary, writeDiary, type Diary } from '../src/store/diary'

const steps = fullRosary()
const prayers = steps.filter((s) => s.kind === 'prayer').map((s) => s.prayer!)
const count = (p: string) => prayers.filter((x) => x === p).length

describe('the physical rosary', () => {
  it('has 59 beads: 53 small and 6 large, plus crucifix and centrepiece', () => {
    expect(BEAD_COUNT).toBe(59)
    expect(NODE_KINDS.filter((k) => k === 'small')).toHaveLength(53)
    expect(NODE_KINDS.filter((k) => k === 'large')).toHaveLength(6)
    expect(NODE_KINDS).toHaveLength(LAST_BEAD + 1)
  })
})

describe('the prayer sequence', () => {
  it('contains the traditional number of each prayer', () => {
    expect(count('hailMary')).toBe(53)
    expect(count('ourFather')).toBe(6)
    expect(count('gloryBe')).toBe(6)
    expect(count('fatima')).toBe(5)
    expect(count('creed')).toBe(1)
    expect(count('salve')).toBe(1)
    expect(count('concluding')).toBe(1)
    expect(count('sign')).toBe(2)
    expect(steps.filter((s) => s.kind === 'mystery')).toHaveLength(5)
  })
  it('opens and closes in the traditional order', () => {
    expect(prayers.slice(0, 8)).toEqual(['sign', 'creed', 'ourFather', 'hailMary', 'hailMary', 'hailMary', 'gloryBe', 'ourFather'])
    expect(prayers.slice(-5)).toEqual(['gloryBe', 'fatima', 'salve', 'concluding', 'sign'])
  })
  it('announces each mystery, then prays Our Father, ten Hail Marys, Glory Be and Fatima Prayer', () => {
    for (let d = 0; d < 5; d++) {
      const got = steps.filter((s) => s.decade === d).map((s) => (s.kind === 'mystery' ? 'mystery' : s.prayer))
      expect(got).toEqual(['mystery', 'ourFather', ...Array(10).fill('hailMary'), 'gloryBe', 'fatima'])
    }
  })
  it('prays every bead exactly once, on the right kind of bead, never moving backwards', () => {
    const touched = steps.filter((s) => s.prayer === 'hailMary' || s.prayer === 'ourFather').map((s) => s.focus)
    expect(new Set(touched).size).toBe(59)
    for (const s of steps) {
      if (s.prayer === 'hailMary') expect(NODE_KINDS[s.focus]).toBe('small')
      if (s.prayer === 'ourFather') expect(NODE_KINDS[s.focus]).toBe('large')
      if (s.prayer === 'salve') expect(NODE_KINDS[focusToNode(s.focus)]).toBe('center')
    }
    steps.reduce((a, b) => { expect(b.focus).toBeGreaterThanOrEqual(a.focus); return b })
  })
  it('supports a single decade', () => {
    for (let d = 0; d < 5; d++) expect(singleDecade(d).filter((s) => s.prayer === 'hailMary')).toHaveLength(10)
  })
  it('finds the step for a touched bead', () => {
    expect(steps[stepForNode(steps, 7, 9)!].count).toBe(1)
    expect(stepForNode(steps, 0, steps.length - 2)).toBe(steps.length - 2)
  })
})

describe('the calendar', () => {
  it('recommends mysteries by weekday', () => {
    const week = Array.from({ length: 7 }, (_, i) => mysteriesForDay(new Date(2024, 0, 7 + i)))
    expect(week).toEqual(['glorious', 'joyful', 'sorrowful', 'glorious', 'luminous', 'sorrowful', 'joyful'])
  })
  it('counts days in a row across months', () => {
    expect(streak(new Set(['2026-02-27', '2026-02-28', '2026-03-01']), new Date(2026, 2, 2))).toBe(3)
    expect(streak(new Set(['2026-02-27']), new Date(2026, 2, 2))).toBe(0)
  })
  it('lays out months from Monday', () => {
    expect(monthGrid(2024, 0)[0]?.getDate()).toBe(1)
    expect(monthGrid(2024, 1).filter(Boolean)).toHaveLength(29)
  })
})

const shape = (o: unknown): unknown => (typeof o === 'object' && o ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, shape(v)])) : (String(o).match(/{{\w+}}/g) ?? []).sort().join())
const SCRIPT: Record<string, RegExp> = { ml: /[\u0D00-\u0D7F]/, ta: /[\u0B80-\u0BFF]/, hi: /[\u0900-\u097F]/ }

describe.each(LANGS)('language %s', (lang) => {
  const p = PACKS[lang]
  it('translates every interface string with the same placeholders', () => expect(shape(p.ui)).toEqual(shape(PACKS.en.ui)))
  it('has all prayers and twenty mysteries with scripture', () => {
    for (const x of Object.values(p.prayers)) expect(x.title.length * x.text.length).toBeGreaterThan(0)
    for (const s of SET_IDS) {
      expect(p.mysteries[s]).toHaveLength(5)
      p.mysteries[s].forEach((m, i) => {
        expect(m.every((t) => t.length > 1)).toBe(true)
        expect(mysteryPassage(lang, s, i).text.length).toBeGreaterThan(15)
      })
    }
    for (let i = 0; i < 14; i++) expect(dailyPassage(lang, i).ref).not.toContain('undefined')
  })
  it('is written in its own script and normalised', () => {
    const all = JSON.stringify([p.ui, p.prayers, p.mysteries])
    expect(all).toBe(all.normalize('NFC'))
    if (SCRIPT[lang]) for (const x of Object.values(p.prayers)) expect(x.text).toMatch(SCRIPT[lang])
    // no stray characters from another Indic script
    for (const [other, re] of Object.entries(SCRIPT)) if (other !== lang) expect(all).not.toMatch(re)
  })
})

describe('the session', async () => {
  const mem = new Map<string, string>()
  Object.assign(globalThis, { localStorage: { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => mem.set(k, v), removeItem: (k: string) => mem.delete(k) } })
  const { useStore, resetCooldown } = await import('../src/store')
  const s = () => useStore.getState()
  beforeEach(() => { useStore.setState({ session: null, history: [], intentions: [], deleted: {}, view: 'home', paused: false }); resetCooldown() })

  it('ignores a second move made too quickly', () => {
    s().begin({ set: 'joyful', mode: 'traditional', decade: 0, intentionId: null })
    expect(s().next()).toBe(true)
    expect(s().next()).toBe(false)
    expect(s().session!.index).toBe(1)
  })
  it('asks before moving to a distant bead', () => {
    s().begin({ set: 'joyful', mode: 'traditional', decade: 0, intentionId: null })
    s().touchBead(20)
    expect(s().session!.index).toBe(0)
    expect(s().pendingJump).toBe(20)
  })
  it('does not move while paused', () => {
    s().begin({ set: 'joyful', mode: 'traditional', decade: 0, intentionId: null })
    s().setPaused(true)
    expect(s().next()).toBe(false)
  })
  it('prays through to completion, records it and counts the intention', () => {
    const iid = s().addIntention('For peace')
    s().begin({ set: 'glorious', mode: 'traditional', decade: 0, intentionId: iid })
    expect(s().session!.opened).toBe(false)
    for (let i = 0; i <= steps.length; i++) { resetCooldown(); s().next() }
    expect(s().view).toBe('complete')
    expect(s().session).toBeNull()
    expect(s().history[0]).toMatchObject({ set: 'glorious', intention: 'For peace' })
    expect(offered(s().intentions[0], s().history)).toBe(1)
    s().clearHistory()
    expect(s().history).toEqual([])
    expect(offered(s().intentions[0], s().history)).toBe(1)
  })
  it('saves progress to local storage', () => {
    s().begin({ set: 'luminous', mode: 'traditional', decade: 0, intentionId: null })
    s().goTo(33)
    expect(JSON.parse(mem.get('holy-rosary')!).state.session.index).toBe(33)
  })
  it('keeps a Rosary written by hand in its place, and lets it be changed or removed', () => {
    const iid = s().addIntention('For my family')
    const entry = { set: 'joyful' as const, mode: 'traditional' as const, decade: 0, minutes: null, intention: 'For my family', intentionId: iid }
    s().saveEntry({ ...entry, at: 2000 })
    s().saveEntry({ ...entry, at: 1000, note: 'At home' })
    expect(s().history.map((h) => h.at)).toEqual([2000, 1000])
    expect(offered(s().intentions[0], s().history)).toBe(2)
    const old = s().history[1].id
    s().saveEntry({ ...entry, at: 3000, note: 'In church' }, old)
    expect(s().history[0]).toMatchObject({ id: old, at: 3000, note: 'In church' })
    s().deleteHistory(old)
    expect(s().history).toHaveLength(1)
    expect(s().deleted[old]).toBeGreaterThan(0)
  })
})

describe('joining the diaries of two devices', () => {
  const entry = (id: string, at: number, more = {}) => ({ id, at, set: 'joyful' as const, mode: 'traditional' as const, decade: 0, minutes: 20, intention: null, ...more })
  const diary = (d: Partial<Diary>): Diary => ({ history: [], intentions: [], deleted: {}, ...d })
  it('keeps what either has, newest first, whichever is asked first', () => {
    const a = diary({ history: [entry('a', 1)] }), b = diary({ history: [entry('b', 2)] })
    expect(mergeDiaries(a, b).history.map((h) => h.id)).toEqual(['b', 'a'])
    expect(writeDiary(mergeDiaries(a, b))).toBe(writeDiary(mergeDiaries(b, a)))
  })
  it('takes the later change', () => {
    const a = diary({ history: [entry('x', 1, { note: 'old', updated: 5 })] }), b = diary({ history: [entry('x', 1, { note: 'new', updated: 9 })] })
    expect(mergeDiaries(a, b).history[0].note).toBe('new')
    expect(mergeDiaries(b, a).history[0].note).toBe('new')
  })
  it('does not bring back what was removed', () => {
    const merged = mergeDiaries(diary({ deleted: { x: 10 } }), diary({ history: [entry('x', 1)] }))
    expect(merged.history).toEqual([])
    expect(merged.deleted).toEqual({ x: 10 })
  })
  it('reads back what it wrote, and refuses what it does not know', () => {
    const d = diary({ history: [entry('x', 1, { note: 'ജപമാല' })], intentions: [{ id: 'i', text: 'Peace', createdAt: 1, prayed: 2 }], deleted: { y: 3 } })
    expect(readDiary(writeDiary(d))).toEqual(d)
    expect(() => readDiary('{"version":2}')).toThrow()
    expect(() => readDiary('not a diary')).toThrow()
  })
})
