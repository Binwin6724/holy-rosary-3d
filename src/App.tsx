import { MotionConfig } from 'framer-motion'
import { Component, Suspense, lazy, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { setEffectsVolume, setMusic, unlock } from './audio/ambience'
import { loadManifest } from './audio/narration'
import { PACKS, i18n } from './locales'
import { hideSplash, systemBars } from './native'
import { stepsOf, useStore } from './store'
import type { Framing } from './three/RosaryCanvas'
import { resetView } from './three/stage'
import { Complete } from './ui/Complete'
import { Gestures } from './ui/Gestures'
import { Home } from './ui/Home'
import { OldHome } from './ui/OldHome'
import { RosaryMap } from './ui/RosaryMap'
import { Session } from './ui/Session'
import { useMedia, usePage } from './ui/hooks'

// Fetched at once, without waiting for the first screen.
const scene = import('./three/RosaryCanvas')
scene.catch(() => {})
const RosaryCanvas = lazy(() => scene)

/** Only for finding the cause of a crash on the Android emulator. */
const VARIANT: string = import.meta.env.VITE_VARIANT ?? ''

function webgl(): boolean {
  if (VARIANT === 'no3d') return false
  if (VARIANT === 'noprobe') return true
  if (new URLSearchParams(location.search).has('flat')) return false
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return !!gl
  } catch { return false }
}

class Safe extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFail() }
  render() { return this.state.failed ? null : this.props.children }
}

export default function App() {
  const { t } = useTranslation()
  const s = useStore((st) => st.settings)
  const view = useStore((st) => st.view)
  const page = usePage()
  const [ready, setReady] = useState(VARIANT !== 'late')
  useEffect(() => { const t = setTimeout(() => setReady(true), 4000); return () => clearTimeout(t) }, [])
  const choosing = view === 'home' && page === 'rosary'
  // Only what is needed from the session: it also keeps time, and that must not redraw everything.
  const mode = useStore((st) => st.session?.mode)
  const step = useStore((st) => (st.view === 'session' && st.session ? stepsOf(st.session)[st.session.index] : null))
  const opened = useStore((st) => !!st.session?.opened)
  const [flat, setFlat] = useState(() => !webgl())
  const tall = useMedia('(max-width: 767px)')
  const narrow = useMedia('(max-width: 1079px)')
  const deviceLight = useMedia('(prefers-color-scheme: light)')
  const light = s.theme === 'light' || (s.theme === 'system' && deviceLight)

  useEffect(() => { void loadManifest(); hideSplash() }, [])
  useEffect(() => {
    document.documentElement.dataset.theme = light ? 'light' : 'dark'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? '#f7f1e5' : '#17120e')
    systemBars(light)
  }, [light])
  useEffect(() => {
    void i18n.changeLanguage(s.lang)
    document.documentElement.lang = PACKS[s.lang].tag
    document.title = PACKS[s.lang].ui.app
  }, [s.lang])

  // Music plays only while praying, and rests with the prayer.
  const paused = useStore((st) => st.paused)
  const music = s.music && ((view === 'session' && !paused && mode !== 'silent') || view === 'complete')
  useEffect(() => { setMusic(music, s.musicVolume) }, [music, s.musicVolume])
  useEffect(() => { setEffectsVolume(s.effectsVolume) }, [s.effectsVolume])
  useEffect(() => {
    if (view === 'home') return
    const once = () => unlock()
    window.addEventListener('pointerdown', once, { once: true })
    window.addEventListener('keydown', once, { once: true })
    return () => { window.removeEventListener('pointerdown', once); window.removeEventListener('keydown', once) }
  }, [view])
  useEffect(() => { resetView(); window.scrollTo(0, 0) }, [view, page])

  const focus = step ? step.focus : view === 'complete' ? 62 : choosing ? 6 : 0
  const mystery = step?.kind === 'mystery' && opened
  const framing = useMemo<Framing>(() => {
    if (choosing) return tall ? { x: 0, y: 0.24, height: 16 } : { x: narrow ? 0.29 : 0.2, y: 0.05, height: 11 }
    if (view === 'home') return tall ? { x: 0, y: 0.19, height: 11 } : { x: narrow ? 0.29 : 0.17, y: narrow ? -0.08 : -0.2, height: narrow ? 11 : 9.6 }
    if (view === 'complete') return tall ? { x: 0, y: 0.32, height: 7.6 } : { x: -0.2, y: 0.02, height: 3.7 }
    if (mystery) return tall ? { x: 0.2, y: 0.25, height: 9 } : { x: 0.34, y: 0.06, height: 5.4 }
    const atCross = focus < 0.5 || focus > 61.5
    const up = !s.showText ? 0.04 : s.expanded ? 0.33 : 0.19
    return { x: 0, y: atCross ? up + 0.02 : up, height: (tall ? 6.8 : 5.3) * (s.expanded && s.showText ? 1.25 : 1) * (atCross ? 1.02 : 1) }
  }, [view, choosing, tall, narrow, mystery, focus, s.showText, s.expanded])

  return (
    <MotionConfig reducedMotion={s.reducedMotion ? 'always' : 'user'}>
      <div className="fixed inset-0" aria-hidden={!flat}>
        {flat ? (
          <div className="absolute inset-0" style={{ background: 'radial-gradient(circle at 60% 35%, color-mix(in srgb, var(--gold) 16%, var(--ground)), var(--ground) 65%)' }}>
            {view !== 'session' && <RosaryMap focus={focus} label={t('pray.map')} className={tall ? 'mx-auto mt-16 h-[42svh]' : `absolute top-[12svh] h-[76svh] ${view === 'home' ? 'right-[10vw]' : 'left-[10vw]'}`} />}
          </div>
        ) : (
          <Safe onFail={() => setFlat(true)}>
            <Suspense fallback={null}>
              {ready && <RosaryCanvas material={s.material} environment={s.environment} focus={focus} framing={framing} quality={s.quality} calm={s.reducedMotion} light={light} glow={view !== 'home'} drift={view !== 'session'} />}
            </Suspense>
          </Safe>
        )}
      </div>
      {!flat && (view !== 'home' || choosing) && <Gestures praying={view === 'session'} />}
      <main>
        {view === 'home' && (VARIANT === 'oldhome' ? <OldHome /> : <Home />)}
        {view === 'session' && <Session flat={flat} />}
        {view === 'complete' && <Complete />}
      </main>
    </MotionConfig>
  )
}
