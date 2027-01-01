import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { syncNow } from '../cloud'
import { dayKey, mysteriesForDay } from '../engine/calendar'
import { SET_IDS, type SetId } from '../engine/types'
import { PACKS } from '../locales'
import { useStore, type Completed } from '../store'
import { IntentionField, type Offering } from './IntentionField'
import { Choice, Sheet } from './controls'

const noon = (day: string) => { const [y, m, d] = day.split('-').map(Number); return new Date(y, m - 1, d, 12) }

/** Writes a Rosary in the diary by hand, or corrects one. `day` or `entry` opens it. */
export function EntrySheet({ open, day, entry, onClose }: { open: boolean; day: string; entry: Completed | null; onClose: () => void }) {
  const { t } = useTranslation()
  const lang = useStore((s) => s.settings.lang)
  const [date, setDate] = useState(day)
  const [chosen, setChosen] = useState<SetId | null>(null)
  const [single, setSingle] = useState(false)
  const [decade, setDecade] = useState(0)
  const [offer, setOffer] = useState<Offering>({ id: '', fresh: '' })
  const [minutes, setMinutes] = useState('')
  const [note, setNote] = useState('')
  useEffect(() => {
    if (!open) return
    const listed = entry?.intentionId && useStore.getState().intentions.some((i) => i.id === entry.intentionId)
    setDate(entry ? dayKey(new Date(entry.at)) : day)
    setChosen(entry?.set ?? null)
    setSingle(entry?.mode === 'single')
    setDecade(entry?.decade ?? 0)
    setOffer({ id: listed ? entry.intentionId! : '', fresh: listed ? '' : entry?.intention ?? '' })
    setMinutes(entry?.minutes ? String(entry.minutes) : '')
    setNote(entry?.note ?? '')
  }, [open, day, entry])

  const today = dayKey(new Date())
  const good = /^\d{4}-\d\d-\d\d$/.test(date) && date <= today
  // Until the person chooses, the mysteries follow the day.
  const set = chosen ?? mysteriesForDay(good ? noon(date) : new Date())
  const save = () => {
    const { intentions, addIntention, saveEntry } = useStore.getState()
    const fresh = offer.fresh.trim()
    const same = !!entry && !!fresh && fresh === entry.intention
    const intentionId = same ? entry.intentionId ?? null : fresh ? addIntention(fresh) : offer.id || null
    saveEntry({
      at: entry && dayKey(new Date(entry.at)) === date ? entry.at : date === today ? Date.now() : noon(date).getTime(),
      set, mode: single ? 'single' : entry && entry.mode !== 'single' ? entry.mode : 'traditional', decade: single ? decade : 0,
      minutes: Math.min(600, Math.round(Number(minutes))) || null,
      intention: fresh || (intentions.find((i) => i.id === intentionId)?.text ?? null), intentionId, note: note.trim() || undefined,
    }, entry?.id)
    void syncNow()
    onClose()
  }
  const label = 'mb-1.5 block text-soft'
  return (
    <Sheet open={open} onClose={onClose} title={t(entry ? 'journal.editEntry' : 'journal.add')}
      footer={<button type="submit" form="entry" disabled={!good} className="btn btn-gold w-full text-lg disabled:opacity-50">{t('intentions.save')}</button>}>
      <form id="entry" className="space-y-6 pt-1" onSubmit={(e) => { e.preventDefault(); if (good) save() }}>
        <div><label htmlFor="entry-date" className={label}>{t('journal.date')}</label><input id="entry-date" className="field" type="date" required max={today} value={date} onChange={(e) => setDate(e.target.value)} /></div>
        <div><p className={label}>{t('prepare.mysteries')}</p><Choice label={t('prepare.mysteries')} value={set} onChange={setChosen} options={SET_IDS.map((id) => ({ id, label: t(`sets.${id}`) }))} /></div>
        <div>
          <p className={label}>{t('journal.what')}</p>
          <Choice label={t('journal.what')} value={single ? 'single' : 'full'} onChange={(v) => setSingle(v === 'single')} options={[{ id: 'full', label: t('journal.full') }, { id: 'single', label: t('modes.single') }]} />
          {single && (
            <select className="field mt-3" aria-label={t('prepare.decade')} value={decade} onChange={(e) => setDecade(Number(e.target.value))}>
              {PACKS[lang].mysteries[set].map(([title], i) => <option key={i} value={i}>{i + 1}. {title}</option>)}
            </select>
          )}
        </div>
        <div><p className={label}>{t('pray.intention')}</p><IntentionField value={offer} onChange={setOffer} /></div>
        <div><label htmlFor="entry-note" className={label}>{t('journal.note')}</label><textarea id="entry-note" className="field resize-none" rows={4} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} /></div>
        <div><label htmlFor="entry-minutes" className={label}>{t('journal.minutesField')}</label><input id="entry-minutes" className="field !w-32" type="number" inputMode="numeric" min={1} max={600} value={minutes} onChange={(e) => setMinutes(e.target.value)} /></div>
      </form>
    </Sheet>
  )
}
