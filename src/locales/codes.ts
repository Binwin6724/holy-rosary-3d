export const LANGS = ['en', 'ml', 'ta', 'hi', 'la', 'es', 'fr', 'it', 'pt'] as const
export type LangCode = (typeof LANGS)[number]

export function detectLang(): LangCode {
  const prefs = typeof navigator === 'undefined' ? [] : navigator.languages ?? [navigator.language]
  for (const p of prefs) {
    const code = p.slice(0, 2) as LangCode
    if (LANGS.includes(code)) return code
  }
  return 'en'
}
