import { useTranslation } from 'react-i18next'
import { useStore } from '../store'

/** An intention from the list, or a new one in the person's own words. */
export interface Offering { id: string; fresh: string }

export function IntentionField({ value, onChange }: { value: Offering; onChange: (v: Offering) => void }) {
  const { t } = useTranslation()
  const intentions = useStore((s) => s.intentions)
  return (
    <>
      {intentions.length > 0 && (
        <select className="field mb-3" aria-label={t('prepare.intention')} value={value.fresh ? '' : value.id} onChange={(e) => onChange({ id: e.target.value, fresh: '' })}>
          <option value="">{t('prepare.none')}</option>
          {intentions.map((i) => <option key={i.id} value={i.id}>{i.text.length > 70 ? `${i.text.slice(0, 70)}…` : i.text}</option>)}
        </select>
      )}
      <textarea className="field resize-none field-sizing-content min-h-20 max-h-60" rows={2} maxLength={400} value={value.fresh} placeholder={t('intentions.placeholder')} aria-label={t('intentions.placeholder')} onChange={(e) => onChange({ ...value, fresh: e.target.value })} />
    </>
  )
}
