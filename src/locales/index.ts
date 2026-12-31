import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import scripture from '../content/scripture.json'
import type { SetId } from '../engine/types'
import { LANGS, type LangCode } from './codes'
import type { LocalePack } from './types'
import en from './en'
import es from './es'
import fr from './fr'
import hi from './hi'
import it from './it'
import la from './la'
import ml from './ml'
import pt from './pt'
import ta from './ta'

/**
 * To add a language: write a pack like en.ts, list its code in codes.ts, register it here,
 * and add its passages to content/scripture.json. The compiler reports anything missing.
 */
export const PACKS: Record<LangCode, LocalePack> = { en, ml, ta, hi, la, es, fr, it, pt }

void i18n.use(initReactI18next).init({
  resources: Object.fromEntries(LANGS.map((l) => [l, { translation: PACKS[l].ui }])),
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

const bible = scripture.text as Record<LangCode, { mysteries: Record<SetId, string[]>; daily: string[] }>
const refs = scripture.refs as { mysteries: Record<SetId, string[]>; daily: string[] }

/** Conventional abbreviations of the biblical books, per language. */
const BOOKS: Record<LangCode, Record<string, string>> = {
  en: { MAT: 'Matthew', MRK: 'Mark', LUK: 'Luke', JHN: 'John', ACT: 'Acts', REV: 'Revelation' },
  ml: { MAT: 'മത്തായി', MRK: 'മർക്കോസ്', LUK: 'ലൂക്കാ', JHN: 'യോഹന്നാൻ', ACT: 'നടപടി', REV: 'വെളിപാട്' },
  ta: { MAT: 'மத்தேயு', MRK: 'மாற்கு', LUK: 'லூக்கா', JHN: 'யோவான்', ACT: 'திருத்தூதர் பணிகள்', REV: 'திருவெளிப்பாடு' },
  hi: { MAT: 'मत्ती', MRK: 'मारकुस', LUK: 'लूकस', JHN: 'योहन', ACT: 'प्रेरित-चरित', REV: 'प्रकाशना' },
  la: { MAT: 'Matthaeus', MRK: 'Marcus', LUK: 'Lucas', JHN: 'Ioannes', ACT: 'Actus', REV: 'Apocalypsis' },
  es: { MAT: 'Mateo', MRK: 'Marcos', LUK: 'Lucas', JHN: 'Juan', ACT: 'Hechos', REV: 'Apocalipsis' },
  fr: { MAT: 'Matthieu', MRK: 'Marc', LUK: 'Luc', JHN: 'Jean', ACT: 'Actes', REV: 'Apocalypse' },
  it: { MAT: 'Matteo', MRK: 'Marco', LUK: 'Luca', JHN: 'Giovanni', ACT: 'Atti', REV: 'Apocalisse' },
  pt: { MAT: 'Mateus', MRK: 'Marcos', LUK: 'Lucas', JHN: 'João', ACT: 'Atos', REV: 'Apocalipse' },
}
const cite = (lang: LangCode, ref: string) => {
  const [book, place] = ref.split(' ')
  return `${BOOKS[lang][book]} ${place.replace('-', '–')}`
}

export interface Passage { text: string; ref: string }
export const mysteryPassage = (lang: LangCode, set: SetId, i: number): Passage => ({
  text: bible[lang].mysteries[set][i], ref: cite(lang, refs.mysteries[set][i]),
})
export const dailyPassage = (lang: LangCode, day: number): Passage => {
  const i = day % refs.daily.length
  return { text: bible[lang].daily[i], ref: cite(lang, refs.daily[i]) }
}

const LATIN_MONTHS = ['Ianuarius', 'Februarius', 'Martius', 'Aprilis', 'Maius', 'Iunius', 'Iulius', 'Augustus', 'September', 'October', 'November', 'December']
const LATIN_DAYS = ['Dominica', 'Feria secunda', 'Feria tertia', 'Feria quarta', 'Feria quinta', 'Feria sexta', 'Sabbatum']
export const formatMonth = (lang: LangCode, d: Date) => (lang === 'la'
  ? `${LATIN_MONTHS[d.getMonth()]} ${d.getFullYear()}`
  : new Intl.DateTimeFormat(PACKS[lang].tag, { month: 'long', year: 'numeric' }).format(d))
export const formatDay = (lang: LangCode, d: Date) => (lang === 'la'
  ? `${LATIN_DAYS[d.getDay()]}, ${d.getDate()} ${LATIN_MONTHS[d.getMonth()]}`
  : new Intl.DateTimeFormat(PACKS[lang].tag, { weekday: 'long', day: 'numeric', month: 'long' }).format(d))
/** Monday-first single-letter weekday headings. */
export const weekdayInitials = (lang: LangCode): string[] => (lang === 'la'
  ? ['II', 'III', 'IV', 'V', 'VI', 'S', 'D']
  : Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(PACKS[lang].tag, { weekday: 'narrow' }).format(new Date(2024, 0, 1 + i))))

export { i18n, LANGS }
export type { LangCode }
