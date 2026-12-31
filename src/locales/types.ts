import type { PrayerId, SetId } from '../engine/types'
import type { ui } from './en'

export interface Prayer { title: string; text: string }
/** [title, fruit of the mystery, brief meditation] */
export type MysteryText = [title: string, fruit: string, meditation: string]

/** Everything a language needs. TypeScript reports any key a new language leaves out. */
export interface LocalePack {
  /** Name of the language in the language itself */
  name: string
  /** BCP 47 tag used for dates and speech */
  tag: string
  /** Speech tags to try, in order */
  speech: string[]
  /** Source of the scripture passages */
  bible: string
  ui: typeof ui
  prayers: Record<PrayerId, Prayer>
  mysteries: Record<SetId, MysteryText[]>
}
