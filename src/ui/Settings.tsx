import { useTranslation } from 'react-i18next'
import { ART } from '../content/art'
import { SET_IDS } from '../engine/types'
import { LANGS, PACKS, type LangCode } from '../locales'
import { ENVIRONMENT_IDS, MATERIAL_IDS, useStore, type MaterialId, type QualityId, type ThemeId } from '../store'
import { FINISHES } from '../three/materials'
import { useScene, type Look } from '../three/stage'
import { Choice, Sheet, Slider, Toggle } from './controls'
import { useInstall, useVoiceAvailable } from './hooks'
import { HeartIcon } from './icons'

export function LanguageSelect({ id, compact }: { id: string; compact?: boolean }) {
  const { t } = useTranslation()
  const lang = useStore((s) => s.settings.lang)
  const set = useStore((s) => s.set)
  return (
    <select id={id} className={compact ? 'field !w-auto !border-transparent !bg-transparent !py-1.5' : 'field'} aria-label={t('settings.language')} value={lang}
      onChange={(e) => { const next = e.target.value as LangCode; set({ lang: next, ...(useStore.getState().settings.secondLang === next ? { secondLang: null } : {}) }) }}>
      {LANGS.map((l) => <option key={l} value={l} lang={l}>{PACKS[l].name}</option>)}
    </select>
  )
}

/** True from choosing something new for the 3D scene until it is on screen. */
function useArriving(what: keyof Look & ('material' | 'environment' | 'quality')) {
  const chosen = useStore((s) => s.settings[what])
  return useScene((s) => !!s.shown && s.shown[what] !== chosen)
}

export function DesignPicker() {
  const { t } = useTranslation()
  const material = useStore((s) => s.settings.material)
  const favorites = useStore((s) => s.settings.favorites)
  const busy = useArriving('material')
  const set = useStore((s) => s.set)
  const toggle = useStore((s) => s.toggleFavorite)
  const order = [...MATERIAL_IDS].sort((a, b) => Number(favorites.includes(b)) - Number(favorites.includes(a)))
  return (
    <div className="@container"><div role="group" aria-label={t('settings.design')} className="grid grid-cols-1 gap-x-6 gap-y-1 @sm:grid-cols-2 @xl:grid-cols-3">
      {order.map((m: MaterialId) => {
        const on = m === material
        const fav = favorites.includes(m)
        return (
          <div key={m} className="flex min-w-0 items-center">
            <button type="button" aria-pressed={on} aria-busy={on && busy} onClick={() => set({ material: m })} className="flex min-h-14 min-w-0 flex-1 items-center gap-3 text-left leading-tight">
              <span className="relative size-9 flex-none rounded-full" style={{ background: FINISHES[m].swatch, boxShadow: on && !busy ? '0 0 0 2px var(--ground), 0 0 0 3.5px var(--gold)' : 'none' }}>{on && busy && <span className="spinner absolute -inset-1" />}</span>
              <span className={on ? 'text-gold' : ''}>{t(`materials.${m}`)}</span>
            </button>
            <button type="button" className="icon-btn !size-10" aria-pressed={fav} aria-label={`${t(fav ? 'settings.unfavorite' : 'settings.favorite')}: ${t(`materials.${m}`)}`} onClick={() => toggle(m)}>
              <HeartIcon width={18} height={18} fill={fav ? 'currentColor' : 'none'} style={{ opacity: fav ? 1 : 0.5 }} />
            </button>
          </div>
        )
      })}
    </div></div>
  )
}

export function PlacePicker() {
  const { t } = useTranslation()
  const environment = useStore((s) => s.settings.environment)
  const set = useStore((s) => s.set)
  const busy = useArriving('environment')
  return <Choice busy={busy} label={t('settings.place')} value={environment} onChange={(environment) => set({ environment })} options={ENVIRONMENT_IDS.map((id) => ({ id, label: t(`places.${id}`) }))} />
}

const Group = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="border-t border-line py-5 first:border-0 first:pt-1">
    <h3 className="mb-3 text-[1.35rem]"><span className="display">{title}</span></h3>
    <div className="space-y-4">{children}</div>
  </section>
)

export function SettingsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation()
  const s = useStore((st) => st.settings)
  const set = useStore((st) => st.set)
  const voice = useVoiceAvailable(s.lang)
  const install = useInstall()
  const redrawing = useArriving('quality')
  const pct = (v: number) => `${Math.round(v * 100)}%`
  return (
    <Sheet open={open} onClose={onClose} title={t('nav.settings')}>
      {install && <button type="button" className="btn btn-gold mb-5 w-full" onClick={install}>{t('settings.install')}</button>}
      <Group title={t('settings.general')}>
        <div><label htmlFor="lang" className="mb-1.5 block text-soft">{t('settings.language')}</label><LanguageSelect id="lang" /></div>
        <div>
          <label htmlFor="second" className="mb-1.5 block text-soft">{t('settings.second')}</label>
          <select id="second" className="field" value={s.secondLang ?? ''} onChange={(e) => set({ secondLang: (e.target.value || null) as LangCode | null })}>
            <option value="">{t('settings.noSecond')}</option>
            {LANGS.filter((l) => l !== s.lang).map((l) => <option key={l} value={l} lang={l}>{PACKS[l].name}</option>)}
          </select>
        </div>
        <Slider label={t('settings.textSize')} min={0.8} max={1.7} step={0.05} value={s.textScale} show={pct(s.textScale)} onChange={(textScale) => set({ textScale })} />
        <Slider label={t('settings.reflect')} min={15} max={300} step={15} value={s.reflectSeconds} show={t('settings.seconds', { n: s.reflectSeconds })} onChange={(reflectSeconds) => set({ reflectSeconds })} />
        <Toggle label={t('settings.tracking')} checked={s.tracking} onChange={(tracking) => set({ tracking })} />
      </Group>
      <Group title={t('settings.sound')}>
        <Toggle label={t('settings.narration')} checked={s.narration} onChange={(narration) => set({ narration })} />
        {!voice && <p className="text-soft">{t('settings.noVoice')}</p>}
        {s.narration && (
          <>
            <Slider label={t('settings.volume')} min={0} max={1} step={0.05} value={s.voiceVolume} show={pct(s.voiceVolume)} onChange={(voiceVolume) => set({ voiceVolume })} />
            <Slider label={t('settings.speed')} min={0.6} max={1.4} step={0.05} value={s.rate} show={`${s.rate.toFixed(2)}×`} onChange={(rate) => set({ rate })} />
          </>
        )}
        <Toggle label={t('settings.music')} checked={s.music} onChange={(music) => set({ music })} />
        {s.music && <Slider label={t('settings.volume')} min={0} max={1} step={0.05} value={s.musicVolume} show={pct(s.musicVolume)} onChange={(musicVolume) => set({ musicVolume })} />}
        <Toggle label={t('settings.effects')} checked={s.effects} onChange={(effects) => set({ effects })} />
        {s.effects && <Slider label={t('settings.volume')} min={0} max={1} step={0.05} value={s.effectsVolume} show={pct(s.effectsVolume)} onChange={(effectsVolume) => set({ effectsVolume })} />}
      </Group>
      <Group title={t('settings.design')}><DesignPicker /></Group>
      <Group title={t('settings.place')}><PlacePicker /></Group>
      <Group title={t('settings.theme')}>
        <Choice<ThemeId> label={t('settings.theme')} value={s.theme} onChange={(theme) => set({ theme })} options={(['dark', 'light', 'system'] as const).map((id) => ({ id, label: t(`settings.${id}`) }))} />
        <Toggle label={t('settings.motion')} checked={s.reducedMotion} onChange={(reducedMotion) => set({ reducedMotion })} />
        <p className="text-soft">{t('settings.quality')}</p>
        <Choice<QualityId> busy={redrawing} label={t('settings.quality')} value={s.quality} onChange={(quality) => set({ quality })} options={(['auto', 'high', 'medium', 'low'] as const).map((id) => ({ id, label: t(`settings.${id}`) }))} />
      </Group>
      <Group title={t('settings.credits')}>
        <p className="text-soft"><span className="text-ink">{t('settings.scripture')}:</span> {LANGS.map((l) => `${PACKS[l].name}: ${PACKS[l].bible}`).join(' · ')}</p>
        <ul lang="en" className="space-y-1 text-soft">
          {SET_IDS.flatMap((id) => ART[id]).map((a) => <li key={a.file}>{a.title}, {a.artist}{a.year && `, ${a.year}`}</li>)}
          <li>Paintings: public domain, via Wikimedia Commons</li>
          <li>Church: Cathedral of Belluno, photograph by Massi illi, CC0</li>
          <li>Other places and environment light: Poly Haven, CC0</li>
          <li>Fonts: EB Garamond, Alegreya Sans, Noto Serif, SIL OFL</li>
          <li>Malayalam voice: Solly Rajan Philips, generated with ElevenLabs</li>
          <li>Rosary, music and bells are generated by this application</li>
        </ul>
        <a className="text-gold underline underline-offset-4" href="https://binwin6724.github.io/holy-rosary-3d/privacy.html" target="_blank" rel="noreferrer">{t('settings.privacy')}</a>
      </Group>
    </Sheet>
  )
}
