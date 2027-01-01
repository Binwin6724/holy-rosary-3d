import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useShallow } from 'zustand/react/shallow'
import { useCloud } from '../cloud'
import { dayKey, monthGrid, streak } from '../engine/calendar'
import { PACKS, formatDay, formatMonth, weekdayInitials } from '../locales'
import { useStore, type Completed, type Intention } from '../store'
import { offered } from '../store/diary'
import { cover } from '../three/stage'
import { EntrySheet } from './EntrySheet'
import { GoogleCard } from './GoogleCard'
import { LeftIcon, PlusIcon, RightIcon } from './icons'

const Heading = ({ children }: { children: React.ReactNode }) => <h2 className="text-[2.1rem] md:text-[2.5rem]"><span className="display">{children}</span></h2>

/** Edit and Delete for one line of the diary. Delete asks first, since it also reaches the other devices. */
function LineActions({ of, question, onEdit, onDelete }: { of: string; question: string; onEdit: () => void; onDelete: () => void }) {
  const { t } = useTranslation()
  const [asking, setAsking] = useState(false)
  const back = useRef(false)
  const close = () => { back.current = true; setAsking(false) }
  if (asking) {
    return (
      <div role="group" aria-label={question} className="flex basis-full flex-wrap items-center gap-3 py-2" onKeyDown={(e) => { if (e.key === 'Escape') close() }}>
        <p role="alert">{question}</p>
        <span className="flex gap-3">
          <button type="button" className="btn btn-gold" onClick={onDelete}>{t('intentions.remove')}</button>
          <button type="button" autoFocus className="btn btn-line" onClick={close}>{t('intentions.cancel')}</button>
        </span>
      </div>
    )
  }
  return (
    <span className="flex flex-none gap-4">
      <button type="button" className="min-h-11 text-gold hover:underline" onClick={onEdit} aria-label={`${t('intentions.edit')}: ${of}`}>{t('intentions.edit')}</button>
      <button type="button" ref={(el) => { if (el && back.current) { back.current = false; el.focus() } }} className="min-h-11 text-soft hover:underline" onClick={() => setAsking(true)} aria-label={`${t('intentions.remove')}: ${of}`}>{t('intentions.remove')}</button>
    </span>
  )
}

const Intentions = memo(function Intentions() {
  const { t } = useTranslation()
  const { intentions, addIntention, editIntention, deleteIntention } = useStore(useShallow((s) => ({ intentions: s.intentions, addIntention: s.addIntention, editIntention: s.editIntention, deleteIntention: s.deleteIntention })))
  const history = useStore((s) => s.history)
  const cloud = useCloud((s) => s.on)
  const [text, setText] = useState('')
  const [editing, setEditing] = useState<Intention | null>(null)
  return (
    <div className="grid gap-x-16 gap-y-8 md:grid-cols-[1fr_1.4fr]">
      <div><Heading>{t('intentions.title')}</Heading>{!cloud && <p className="mt-3 text-soft">{t('intentions.info')}</p>}</div>
      <div>
        <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); if (text.trim()) { addIntention(text); setText('') } }}>
          <textarea className="field resize-none field-sizing-content min-h-20 max-h-60" rows={2} maxLength={400} value={text} onChange={(e) => setText(e.target.value)} placeholder={t('intentions.placeholder')} aria-label={t('intentions.placeholder')} />
          <button className="btn btn-line sm:self-start" disabled={!text.trim()} style={{ opacity: text.trim() ? 1 : 0.55 }}>{t('intentions.add')}</button>
        </form>
        {!intentions.length && <p className="mt-6 text-soft">{t('intentions.empty')}</p>}
        <ul className="mt-4">
          {intentions.map((i) => (
            <li key={i.id} className="border-b border-line py-4 last:border-0">
              {editing?.id === i.id ? (
                <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (editing.text.trim()) editIntention(i.id, editing.text); setEditing(null) }}>
                  <textarea autoFocus className="field resize-none field-sizing-content min-h-20 max-h-60" rows={2} maxLength={400} value={editing.text} aria-label={t('intentions.edit')} onChange={(e) => setEditing({ ...editing, text: e.target.value })} />
                  <div className="flex gap-2"><button className="btn btn-gold">{t('intentions.save')}</button><button type="button" className="btn btn-line" onClick={() => setEditing(null)}>{t('intentions.cancel')}</button></div>
                </form>
              ) : (
                <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
                  <p className="min-w-0 flex-1 basis-60 font-serif text-xl break-words">{i.text}{offered(i, history) > 0 && <span className="block font-sans text-base text-soft">{t('intentions.prayed', { n: offered(i, history) })}</span>}</p>
                  <LineActions of={i.text} question={t('intentions.confirmDelete')} onEdit={() => setEditing(i)} onDelete={() => deleteIntention(i.id)} />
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
  const [form, setForm] = useState<{ open: boolean; day: string; entry: Completed | null }>({ open: false, day: '', entry: null })
  const write = (day: string, entry: Completed | null = null) => setForm({ open: true, day, entry })
  const days = useMemo(() => new Set(history.map((h) => dayKey(new Date(h.at)))), [history])
  const today = dayKey(new Date())
  const move = (n: number) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + n, 1))
  const shown = all ? history : history.slice(0, 5)
  const full = history.filter((h) => h.mode !== 'single').length
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Heading>{t('journal.title')}</Heading>
        <button type="button" className="btn btn-gold" onClick={() => write(today)}><PlusIcon width={19} height={19} />{t('journal.add')}</button>
      </div>
      {!tracking && <p className="mt-3 text-soft">{t('journal.off')}</p>}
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
                <button key={i} type="button" disabled={k > today} onClick={() => write(k)} className="group grid h-11 place-items-center disabled:opacity-45" aria-label={`${formatDay(lang, d)}${prayed ? `, ${t('journal.prayedOn')}` : ''}: ${t('journal.add')}`}>
                  <span className="grid size-9 place-items-center rounded-full border border-transparent tabular-nums group-enabled:group-hover:border-gold"
                    style={{ background: prayed ? 'var(--gold)' : undefined, color: prayed ? 'var(--on-gold)' : undefined, boxShadow: k === today ? 'inset 0 0 0 1.5px var(--gold)' : undefined }}>{d.getDate()}</span>
                </button>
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
              <li key={h.id} className="flex flex-wrap items-baseline gap-x-5 border-b border-line py-3 last:border-0">
                <div className="min-w-0 flex-1 basis-56 leading-snug">
                  <p>{t(`sets.${h.set}`)}{h.mode === 'single' && `: ${PACKS[lang].mysteries[h.set][h.decade][0]}`}</p>
                  <p className="break-words text-soft"><span className="inline-block first-letter:uppercase">{formatDay(lang, new Date(h.at))}</span>{h.minutes ? `, ${t('journal.minutes', { n: h.minutes })}` : ''}</p>
                  {h.intention && <p className="break-words text-soft">{t('pray.intention')}: <span className="font-serif italic">{h.intention}</span></p>}
                  {h.note && <p className="mt-1 font-serif text-lg break-words whitespace-pre-line">{h.note}</p>}
                </div>
                <LineActions of={formatDay(lang, new Date(h.at))} question={t('journal.confirmDelete')} onEdit={() => write(today, h)} onDelete={() => deleteHistory(h.id)} />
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
      <EntrySheet {...form} onClose={() => setForm((f) => ({ ...f, open: false }))} />
    </>
  )
})

export function Diary() {
  // The page lies over the rosary completely, so it need not be drawn.
  useEffect(() => cover(), [])
  return (
    <div className="mx-auto w-full max-w-6xl space-y-16 px-5 pt-8 pb-28 md:space-y-20 md:px-10 md:pt-14 md:pb-20">
      <div className="space-y-10"><GoogleCard /><section><Journal /></section></div>
      <section><Intentions /></section>
    </div>
  )
}
