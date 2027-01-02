// @ts-nocheck
import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useShallow } from 'zustand/react/shallow'
import { unlock } from '../audio/ambience'
import { dayKey, dayOfYear, monthGrid, mysteriesForDay, streak } from '../engine/calendar'
import { PACKS, dailyPassage, formatDay, formatMonth, weekdayInitials } from '../locales'
import { stepsOf, useStore, type Intention } from '../store'
import { cover } from '../three/stage'
import { PrepareSheet } from './Prepare'
import { DesignPicker, LanguageSelect, PlacePicker, SettingsSheet } from './Settings'
import { Choice } from './controls'
import { CloseIcon, GearIcon, LeftIcon, RightIcon } from './icons'

const Heading = ({ children }: { children: React.ReactNode }) => <h2 className="text-[2.1rem] md:text-[2.5rem]"><span className="display">{children}</span></h2>

const Intentions = memo(function Intentions() {
  const { t } = useTranslation()
  const { intentions, addIntention, editIntention, deleteIntention } = useStore(useShallow((s) => ({ intentions: s.intentions, addIntention: s.addIntention, editIntention: s.editIntention, deleteIntention: s.deleteIntention })))
  const [text, setText] = useState('')
  const [editing, setEditing] = useState<Intention | null>(null)
  return (
    <div className="grid gap-x-16 gap-y-8 md:grid-cols-[1fr_1.4fr]">
      <div><Heading>{t('intentions.title')}</Heading><p className="mt-3 text-soft">{t('intentions.info')}</p></div>
      <div>
        <form className="flex flex-col gap-3 sm:flex-row sm:items-start" onSubmit={(e) => { e.preventDefault(); if (text.trim()) { addIntention(text); setText('') } }}>
          <textarea className="field resize-none" rows={2} maxLength={400} value={text} onChange={(e) => setText(e.target.value)} placeholder={t('intentions.placeholder')} aria-label={t('intentions.placeholder')} />
          <button className="btn btn-line flex-none" disabled={!text.trim()} style={{ opacity: text.trim() ? 1 : 0.55 }}>{t('intentions.add')}</button>
        </form>
        {!intentions.length && <p className="mt-6 text-soft">{t('intentions.empty')}</p>}
        <ul className="mt-4">
          {intentions.map((i) => (
            <li key={i.id} className="border-b border-line py-4 last:border-0">
              {editing?.id === i.id ? (
                <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (editing.text.trim()) editIntention(i.id, editing.text); setEditing(null) }}>
                  <textarea autoFocus className="field resize-none" rows={2} maxLength={400} value={editing.text} aria-label={t('intentions.edit')} onChange={(e) => setEditing({ ...editing, text: e.target.value })} />
                  <div className="flex gap-2"><button className="btn btn-gold">{t('intentions.save')}</button><button type="button" className="btn btn-line" onClick={() => setEditing(null)}>{t('intentions.cancel')}</button></div>
                </form>
              ) : (
                <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
                  <p className="min-w-0 flex-1 basis-60 font-serif text-xl break-words">{i.text}{i.prayed > 0 && <span className="block font-sans text-base text-soft">{t('intentions.prayed', { n: i.prayed })}</span>}</p>
                  <span className="flex gap-4">
                    <button type="button" className="min-h-11 text-gold hover:underline" onClick={() => setEditing(i)}>{t('intentions.edit')}</button>
                    <button type="button" className="min-h-11 text-soft hover:underline" onClick={() => deleteIntention(i.id)}>{t('intentions.remove')}</button>
                  </span>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
})

const Journal = memo(function Journal() {
  const { t } = useTranslation()
  const { history, deleteHistory, clearHistory, lang, tracking } = useStore(useShallow((s) => ({ history: s.history, deleteHistory: s.deleteHistory, clearHistory: s.clearHistory, lang: s.settings.lang, tracking: s.settings.tracking })))
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const [all, setAll] = useState(false)
  const [asking, setAsking] = useState(false)
  const days = useMemo(() => new Set(history.map((h) => dayKey(new Date(h.at)))), [history])
  const today = dayKey(new Date())
  const move = (n: number) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + n, 1))
  const shown = all ? history : history.slice(0, 5)
  const full = history.filter((h) => h.mode !== 'single').length
  if (!tracking && !history.length) return <><Heading>{t('journal.title')}</Heading><p className="mt-3 text-soft">{t('journal.off')}</p></>
  return (
    <>
      <Heading>{t('journal.title')}</Heading>
      <div className="mt-8 grid gap-x-16 gap-y-10 md:grid-cols-[1fr_1.4fr]">
        <div>
          <div className="flex items-center justify-between">
            <button type="button" className="icon-btn -ml-3" onClick={() => move(-1)} aria-label={t('journal.prevMonth')}><LeftIcon /></button>
            <h3 className="text-xl first-letter:uppercase" aria-live="polite">{formatMonth(lang, month)}</h3>
            <button type="button" className="icon-btn -mr-3" onClick={() => move(1)} aria-label={t('journal.nextMonth')}><RightIcon /></button>
          </div>
          <div className="mt-2 grid grid-cols-7 text-center" role="group" aria-label={t('journal.calendar')}>
            {weekdayInitials(lang).map((d, i) => <span key={i} aria-hidden className="py-1.5 text-soft">{d}</span>)}
            {monthGrid(month.getFullYear(), month.getMonth()).map((d, i) => {
              if (!d) return <span key={i} />
              const k = dayKey(d)
              const prayed = days.has(k)
              return (
                <span key={i} className="grid h-11 place-items-center">
                  <span className="grid size-9 place-items-center rounded-full tabular-nums" aria-label={prayed ? `${d.getDate()}, ${t('journal.prayedOn')}` : undefined}
                    style={{ background: prayed ? 'var(--gold)' : undefined, color: prayed ? 'var(--on-gold)' : undefined, boxShadow: k === today ? 'inset 0 0 0 1.5px var(--gold)' : undefined }}>{d.getDate()}</span>
                </span>
              )
            })}
          </div>
        </div>
        <div>
          <dl className="flex flex-wrap gap-x-12 gap-y-4">
            {[[t('journal.completed'), full], [t('journal.streak'), streak(days)]].map(([k, v]) => (
              <div key={k} className="flex flex-col-reverse"><dt className="text-soft">{k}</dt><dd className="font-serif text-5xl leading-none tabular-nums">{v}</dd></div>
            ))}
          </dl>
          <h3 className="mt-8 mb-1 text-xl">{t('journal.history')}</h3>
          {!history.length && <p className="text-soft">{t('journal.empty')}</p>}
          <ul>
            {shown.map((h) => (
              <li key={h.id} className="flex items-center gap-4 border-b border-line py-3 last:border-0">
                <div className="min-w-0 flex-1 leading-snug">
                  <p>{t(`sets.${h.set}`)}{h.mode === 'single' && `: ${PACKS[lang].mysteries[h.set][h.decade][0]}`}</p>
                  <p className="break-words text-soft"><span className="inline-block first-letter:uppercase">{formatDay(lang, new Date(h.at))}</span>, {t('journal.minutes', { n: h.minutes })}{h.intention && <span className="block font-serif italic">{h.intention}</span>}</p>
                </div>
                <button type="button" className="icon-btn text-soft" onClick={() => deleteHistory(h.id)} aria-label={`${t('intentions.remove')}: ${formatDay(lang, new Date(h.at))}`}><CloseIcon width={17} height={17} /></button>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap items-center gap-x-6">
            {history.length > 5 && <button type="button" className="min-h-11 text-gold hover:underline" aria-expanded={all} onClick={() => setAll(!all)}>{all ? '−' : `+ ${history.length - 5}`}</button>}
            {history.length > 0 && !asking && <button type="button" className="min-h-11 text-soft hover:underline" onClick={() => setAsking(true)}>{t('journal.clear')}</button>}
            {asking && <span className="flex flex-wrap items-center gap-3"><span>{t('journal.confirmClear')}</span><button type="button" className="btn btn-gold" onClick={() => { clearHistory(); setAsking(false) }}>{t('intentions.remove')}</button><button type="button" className="btn btn-line" onClick={() => setAsking(false)}>{t('intentions.cancel')}</button></span>}
          </div>
        </div>
      </div>
    </>
  )
})

export function OldHome() {
  const { t } = useTranslation()
  const { settings, session, resumeSession, set } = useStore()
  const { lang } = settings
  const [preparing, setPreparing] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  // Once the first screen has scrolled away, the page covers the rosary completely.
  const first = useRef<HTMLElement>(null)
  useEffect(() => {
    let undo: (() => void) | undefined
    const o = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting && !undo) undo = cover()
      else if (e.isIntersecting && undo) { undo(); undo = undefined }
    }, { rootMargin: '40px' })
    o.observe(first.current!)
    return () => { o.disconnect(); undo?.() }
  }, [])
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
    <div className="relative z-10">
      <section ref={first} className="relative flex min-h-svh flex-col" id="today">
        {/* Shade behind the words only, so the rosary stays clear */}
        <div aria-hidden className="pointer-events-none absolute inset-0 hidden md:block" style={{ background: `linear-gradient(90deg, var(--ground) ${veil ? '30%' : '12%'}, transparent 62%)`, opacity: 0.9 }} />
        <div aria-hidden className="pointer-events-none absolute inset-0 md:hidden" style={{ background: 'linear-gradient(0deg, var(--ground) 40%, transparent 72%)', opacity: 0.94 }} />
        <header className="relative mx-auto flex w-full max-w-6xl items-center gap-2 px-5 pt-[max(0.9rem,var(--safe-top))] md:px-10">
          <span className="font-serif text-xl">{t('app')}</span>
          <nav className="ml-8 hidden items-center gap-6 lg:flex">
            {(['intentions', 'rosary', 'journal'] as const).map((id) => <a key={id} href={`#${id}`} className="py-2 text-soft hover:text-ink">{t(`nav.${id}`)}</a>)}
          </nav>
          <div className="ml-auto"><LanguageSelect id="home-lang" compact /></div>
          <button type="button" className="icon-btn" onClick={() => setSettingsOpen(true)} aria-label={t('nav.settings')}><GearIcon /></button>
        </header>
        <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col justify-end px-5 pb-8 md:justify-center md:px-10 md:pb-16">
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

      <div className="relative bg-ground">
        <div className="mx-auto max-w-6xl space-y-24 px-5 py-20 md:px-10">
          <section id="intentions" className="scroll-mt-10"><Intentions /></section>
          <section id="rosary" className="scroll-mt-10">
            <div className="grid gap-x-16 gap-y-8 md:grid-cols-[1fr_1.4fr]">
              <Heading>{t('settings.design')}</Heading>
              <div className="space-y-8">
                <DesignPicker />
                <div><h3 className="mb-3 text-xl">{t('settings.place')}</h3><PlacePicker /></div>
                <div><h3 className="mb-3 text-xl">{t('settings.theme')}</h3><Choice label={t('settings.theme')} value={settings.theme} onChange={(theme) => set({ theme })} options={(['dark', 'light', 'system'] as const).map((id) => ({ id, label: t(`settings.${id}`) }))} /></div>
              </div>
            </div>
          </section>
          <section id="journal" className="scroll-mt-10"><Journal /></section>
        </div>
      </div>
      <PrepareSheet open={preparing} onClose={() => setPreparing(false)} />
      <SettingsSheet open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  )
}
