import { SET_IDS } from '../engine/types'
import type { Completed, Intention } from '.'

/** What a person writes and prays: everything that is worth keeping beyond one device. */
export interface Diary {
  history: Completed[]
  intentions: Intention[]
  /** When each removed item was removed, so that it does not return from another device. */
  deleted: Record<string, number>
}

const entryStamp = (h: Completed) => h.updated ?? h.at
const intentionStamp = (i: Intention) => i.updated ?? i.createdAt
export const newestFirst = (h: Completed[]) => [...h].sort((a, b) => b.at - a.at || (a.id < b.id ? -1 : 1))

/** Rosaries offered for an intention, including those prayed while no diary was kept. */
export const offered = (i: Intention, history: Completed[]) => i.prayed + history.filter((h) => h.intentionId === i.id).length

/** Joins two copies. The later change to an item wins; nothing is lost unless it was removed. */
export function mergeDiaries(a: Diary, b: Diary): Diary {
  const deleted = { ...a.deleted }
  for (const [id, at] of Object.entries(b.deleted)) deleted[id] = Math.max(deleted[id] ?? 0, at)
  const join = <T extends { id: string }>(x: T[], y: T[], stamp: (v: T) => number, blend: (won: T, lost: T) => T = (w) => w) => {
    const all = new Map(x.map((v) => [v.id, v]))
    for (const v of y) {
      const mine = all.get(v.id)
      all.set(v.id, !mine ? v : stamp(v) > stamp(mine) ? blend(v, mine) : blend(mine, v))
    }
    return [...all.values()].filter((v) => !((deleted[v.id] ?? 0) >= stamp(v)))
  }
  return {
    history: newestFirst(join(a.history, b.history, entryStamp)),
    intentions: join(a.intentions, b.intentions, intentionStamp, (w, l) => ({ ...w, prayed: Math.max(w.prayed, l.prayed) }))
      .sort((p, q) => q.createdAt - p.createdAt || (p.id < q.id ? -1 : 1)),
    deleted,
  }
}

const ordered = (v: unknown): unknown => (Array.isArray(v) ? v.map(ordered)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => [k, ordered(x)])) : v)
export const writeDiary = (d: Diary) => JSON.stringify(ordered({ version: 1, history: d.history, intentions: d.intentions, deleted: d.deleted }))

/** Reads a saved copy. Throws rather than guess, so a copy it does not understand is never overwritten. */
export function readDiary(text: string): Diary {
  const d = JSON.parse(text)
  if (d?.version !== 1 || !Array.isArray(d.history) || !Array.isArray(d.intentions)) throw new Error('Unknown diary format')
  return {
    history: d.history.filter((h: Completed) => typeof h?.id === 'string' && Number.isFinite(h.at) && SET_IDS.includes(h.set) && h.decade >= 0 && h.decade < 5),
    intentions: d.intentions.filter((i: Intention) => typeof i?.id === 'string' && typeof i.text === 'string' && Number.isFinite(i.createdAt)).map((i: Intention) => ({ ...i, prayed: Number(i.prayed) || 0 })),
    deleted: Object.fromEntries(Object.entries(d.deleted ?? {}).filter((e): e is [string, number] => Number.isFinite(e[1]))),
  }
}
