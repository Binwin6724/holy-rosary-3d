import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { unlock } from '../audio/ambience'
import { dayOfYear, mysteriesForDay } from '../engine/calendar'
import { PACKS, dailyPassage, formatDay } from '../locales'
import { stepsOf, useStore } from '../store'
import { Diary } from './Diary'
import { PrepareSheet } from './Prepare'
import { DesignPicker, LanguageSelect, PlacePicker, SettingsSheet } from './Settings'
import { Choice } from './controls'
import { usePage, type Page } from './hooks'
import { BookIcon, CrossIcon, GearIcon, SunIcon } from './icons'

function Today() {
  const { t } = useTranslation()
  const { settings, session, resumeSession } = useStore()
  const { lang } = settings
  const [preparing, setPreparing] = useState(false)
  const today = mysteriesForDay()
  const verse = dailyPassage(lang, dayOfYear())
  const resume = session && (() => {
    const steps = stepsOf(session)
    const s = steps[session.index]
    return {
      percent: Math.round((session.index / steps.length) * 100),
      where: s.section === 'decade' ? PACKS[lang].mysteries[session.set][s.decade!][0] : t(`sets.${session.set}`),
    }
  })()
  const veil = settings.environment === 'minimal' || settings.theme === 'light'
  return (
    <>
      <section className="relative flex flex-1 flex-col">
        {/* Shade behind the words only, so the rosary stays clear */}
        <div aria-hidden className="pointer-events-none absolute inset-0 hidden md:block" style={{ background: `linear-gradient(90deg, var(--ground) ${veil ? '30%' : '12%'}, transparent 62%)`, opacity: 0.9 }} />
        {VARIANT === 'solid' && <div aria-hidden className="pointer-events-none absolute inset-0 md:hidden" style={{ background: 'linear-gradient(0deg, color-mix(in srgb, var(--ground) 94%, transparent) 40%, transparent 72%)' }} />}
        {VARIANT === 'lower' && <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[72%] md:hidden" style={{ background: 'linear-gradient(0deg, var(--ground) 55.56%, transparent)', opacity: 0.94 }} />}
        {VARIANT === 'both' && <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[72%] md:hidden" style={{ background: 'linear-gradient(0deg, color-mix(in srgb, var(--ground) 94%, transparent) 55.56%, transparent)' }} />}
        <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col justify-end px-5 pb-[calc(6rem+var(--safe-bottom))] md:justify-center md:px-10 md:pb-16">
          <div className="max-w-lg md:max-w-[26rem] lg:max-w-lg">
            <p className="text-lg text-soft first-letter:uppercase">{formatDay(lang, new Date())}</p>
            <h1 className="mt-2 text-[clamp(2.6rem,7.5vw,4.6rem)]"><span className="display inline-block">{t(`sets.${today}`)}</span></h1>
            <ol className="mt-5 hidden space-y-0.5 text-lg text-soft md:block">
              {PACKS[lang].mysteries[today].map(([title]) => <li key={title} className="leading-snug">{title}</li>)}
            </ol>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              {resume && <button type="button" className="btn btn-gold px-7 text-lg" onClick={() => { unlock(); resumeSession() }}>{t('home.resume')}</button>}
              <button type="button" className={`btn px-7 text-lg ${resume ? 'btn-line' : 'btn-gold'}`} onClick={() => setPreparing(true)}>{t('home.start')}</button>
            </div>
            {resume && <p className="mt-3 text-soft">{t('home.resumeAt', resume)}</p>}
            <figure className="mt-9 border-t border-line pt-5">
              <blockquote className="prayer text-[1.3rem]">{verse.text}</blockquote>
              <figcaption className="mt-1.5 text-soft">{verse.ref}</figcaption>
            </figure>
          </div>
        </div>
      </section>
      <PrepareSheet open={preparing} onClose={() => setPreparing(false)} />
    </>
  )
}

/** The rosary itself stays in view, and changes as it is chosen. */
function RosaryDesign() {
  const { t } = useTranslation()
  const theme = useStore((s) => s.settings.theme)
  const set = useStore((s) => s.set)
  return (
    <div className="flex flex-1 items-end md:items-center md:px-10 md:pb-10">
      <div className="pointer-events-auto quiet-scroll max-h-[54svh] w-full space-y-7 overflow-y-auto overscroll-contain rounded-t-3xl border-t border-line px-5 pt-6 pb-[calc(6rem+var(--safe-bottom))] md:max-h-[calc(100svh-8rem)] md:max-w-md md:rounded-3xl md:border md:p-7" style={{ background: 'color-mix(in srgb, var(--solid) 93%, transparent)' }}>
        <h1 className="text-[2rem]"><span className="display">{t('settings.design')}</span></h1>
        <DesignPicker />
        <div><h2 className="mb-3 text-xl">{t('settings.place')}</h2><PlacePicker /></div>
        <div><h2 className="mb-3 text-xl">{t('settings.theme')}</h2><Choice label={t('settings.theme')} value={theme} onChange={(theme) => set({ theme })} options={(['dark', 'light', 'system'] as const).map((id) => ({ id, label: t(`settings.${id}`) }))} /></div>
      </div>
    </div>
  )
}

/** Only for finding the cause of a crash on the Android emulator. */
const VARIANT: string = import.meta.env.VITE_VARIANT ?? ''

const PAGES: { id: Page; name: string; href: string; Icon: typeof SunIcon }[] = [
  { id: 'today', name: 'nav.today', href: '#', Icon: SunIcon },
  { id: 'rosary', name: 'nav.rosary', href: '#rosary', Icon: CrossIcon },
  { id: 'diary', name: 'nav.journal', href: '#diary', Icon: BookIcon },
]

export function Home() {
  const { t } = useTranslation()
  const page = usePage()
  const [settingsOpen, setSettingsOpen] = useState(false)
  return (
    <div data-page={page} className={`relative z-10 flex min-h-svh flex-col ${page === 'diary' ? 'bg-ground' : ''} ${page === 'rosary' ? 'pointer-events-none' : ''}`}>
      <header className="pointer-events-auto relative z-10 mx-auto flex w-full max-w-6xl items-center gap-2 px-5 pt-[max(0.9rem,var(--safe-top))] md:px-10">
        <span className="font-serif text-xl">{t('app')}</span>
        <nav className="ml-8 hidden items-center gap-7 md:flex" aria-label={t('app')}>
          {PAGES.map((p) => <a key={p.id} href={p.href} aria-current={p.id === page ? 'page' : undefined} className={`border-b py-2 ${p.id === page ? 'border-gold text-ink' : 'border-transparent text-soft hover:text-ink'}`}>{t(p.name)}</a>)}
        </nav>
        <div className="ml-auto"><LanguageSelect id="home-lang" compact /></div>
        <button type="button" className="icon-btn" onClick={() => setSettingsOpen(true)} aria-label={t('nav.settings')}><GearIcon /></button>
      </header>
      {page === 'today' && (VARIANT === 'bare' ? <p className="p-10">Start the Rosary</p> : <Today />)}
      {page === 'rosary' && <RosaryDesign />}
      {page === 'diary' && <Diary />}
      {!VARIANT.includes('nobar') && <nav className="pointer-events-auto fixed inset-x-0 bottom-0 z-20 flex border-t border-line pb-[var(--safe-bottom)] md:hidden" style={{ background: 'var(--solid)' }} aria-label={t('app')}>
        {PAGES.map((p) => <a key={p.id} href={p.href} aria-current={p.id === page ? 'page' : undefined} className={`flex min-h-16 flex-1 flex-col items-center justify-center gap-0.5 leading-tight ${p.id === page ? 'text-gold' : 'text-soft'}`}><p.Icon />{t(p.name)}</a>)}
      </nav>}
      {VARIANT === 'below' && <div className="relative bg-ground"><div className="mx-auto max-w-6xl space-y-24 px-5 py-20"><Diary /><DesignPicker /><PlacePicker /></div></div>}
      {VARIANT.includes('long') && <div className="relative h-[200svh] bg-ground" />}
      <div className="pointer-events-auto"><SettingsSheet open={settingsOpen} onClose={() => setSettingsOpen(false)} /></div>
    </div>
  )
}
