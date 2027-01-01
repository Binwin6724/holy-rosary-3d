import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { unlock } from '../audio/ambience'
import { mysteriesForDay } from '../engine/calendar'
import { MODE_IDS, SET_IDS, type ModeId, type SetId } from '../engine/types'
import { PACKS } from '../locales'
import { useStore } from '../store'
import { Choice, Sheet } from './controls'
import { IntentionField, type Offering } from './IntentionField'
import { useVoiceAvailable } from './hooks'

export function PrepareSheet({ open, onClose, initialSet }: { open: boolean; onClose: () => void; initialSet?: SetId }) {
  const { t } = useTranslation()
  const { begin, set: save, addIntention } = useStore()
  const lang = useStore((s) => s.settings.lang)
  const voice = useVoiceAvailable(lang)
  const running = useStore((s) => !!s.session)
  const today = mysteriesForDay()
  const [set, setSet] = useState<SetId>(today)
  const [mode, setMode] = useState<ModeId>('traditional')
  const [decade, setDecade] = useState(0)
  const [offer, setOffer] = useState<Offering>({ id: '', fresh: '' })
  useEffect(() => { if (open) { setSet(initialSet ?? today); setOffer((o) => ({ ...o, fresh: '' })) } }, [open, initialSet, today])

  const start = () => {
    unlock()
    const id = offer.fresh.trim() ? addIntention(offer.fresh) : offer.id || null
    if (mode === 'guided') save({ narration: true })
    begin({ set, mode, decade, intentionId: id })
    onClose()
  }
  const heading = 'mb-3 text-[1.35rem]'
  return (
    <Sheet open={open} onClose={onClose} title={t('prepare.title')} footer={
      <>
        {running && <p className="mb-3 text-soft">{t('prepare.replaces')}</p>}
        <button type="button" className="btn btn-gold w-full text-lg" onClick={start}>{t('prepare.begin')}</button>
      </>
    }>
      <section className="pb-6">
        <h3 className={heading}><span className="display">{t('prepare.mysteries')}</span></h3>
        <div role="radiogroup" aria-label={t('prepare.mysteries')}>
          {SET_IDS.map((id) => (
            <button key={id} type="button" role="radio" aria-checked={id === set} onClick={() => setSet(id)} className="flex min-h-14 w-full items-center gap-4 border-t border-line py-2.5 text-left first:border-0">
              <span className="grid size-5 flex-none place-items-center rounded-full border" style={{ borderColor: id === set ? 'var(--gold)' : 'var(--soft)' }}>{id === set && <span className="size-2.5 rounded-full bg-gold" />}</span>
              <span className="flex-1 leading-snug"><span className={id === set ? 'text-gold' : ''}>{t(`sets.${id}`)}</span><span className="block text-soft">{t(`days.${id}`)}</span></span>
              {id === today && <span className="max-w-28 text-right leading-tight text-gold">{t('prepare.recommended')}</span>}
            </button>
          ))}
        </div>
      </section>
      <section className="border-t border-line py-6">
        <h3 className={heading}><span className="display">{t('prepare.mode')}</span></h3>
        <Choice label={t('prepare.mode')} value={mode} onChange={setMode} options={MODE_IDS.map((id) => ({ id, label: t(`modes.${id}`) }))} />
        <p className="mt-3 text-soft" aria-live="polite">{t(`modeInfo.${mode}`)}</p>
        {mode === 'guided' && !voice && <p className="mt-2 text-gold">{t('settings.noVoice')}</p>}
        {mode === 'single' && (
          <div className="mt-4">
            <label htmlFor="decade" className="mb-1.5 block text-soft">{t('prepare.decade')}</label>
            <select id="decade" className="field" value={decade} onChange={(e) => setDecade(Number(e.target.value))}>
              {PACKS[lang].mysteries[set].map(([title], i) => <option key={i} value={i}>{i + 1}. {title}</option>)}
            </select>
          </div>
        )}
      </section>
      <section className="border-t border-line py-6">
        <h3 className={heading}><span className="display">{t('prepare.intention')}</span></h3>
        <IntentionField value={offer} onChange={setOffer} />
      </section>
    </Sheet>
  )
}
