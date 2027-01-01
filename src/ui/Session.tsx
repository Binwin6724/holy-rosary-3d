import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { bell, unlock } from '../audio/ambience'
import { ART, artUrl } from '../content/art'
import { stepForNode, type Step } from '../engine/sequence'
import type { SetId } from '../engine/types'
import { PACKS, mysteryPassage, type LangCode } from '../locales'
import { beadTap, isNative } from '../native'
import { stepsOf, useStore } from '../store'
import { RosaryMap } from './RosaryMap'
import { SettingsSheet } from './Settings'
import { useIdle, useMedia, useWakeLock } from './hooks'
import { AutoIcon, DownIcon, ExpandIcon, FullIcon, GearIcon, MuteIcon, PauseIcon, ShrinkIcon, SpeakerIcon, TextIcon, TextOffIcon, UpIcon } from './icons'
import { usePrayerSound } from './usePrayerSound'

const EASE = [0.22, 1, 0.36, 1] as const

function Words({ step, lang, second, size }: { step: Step; lang: LangCode; second: LangCode | null; size: number }) {
  const show = (l: LangCode, dim: boolean) => (
    <div lang={l} className={`prayer ${dim ? 'text-soft' : ''}`}>
      {PACKS[l].prayers[step.prayer!].text.split('\n').map((p, i) => <p key={i} className={i ? 'mt-[0.45em]' : ''}>{p}</p>)}
    </div>
  )
  return (
    <div style={{ fontSize: `${1.32 * size}rem` }} className={second ? 'grid gap-x-8 gap-y-4 md:grid-cols-2' : ''}>
      {show(lang, false)}
      {second && show(second, true)}
    </div>
  )
}

/** Time of silence for a mystery, shown as a slowly closing ring. */
function Stillness({ seconds, onDone }: { seconds: number; onDone: () => void }) {
  const { t } = useTranslation()
  const paused = useStore((s) => s.paused)
  const [left, setLeft] = useState(seconds)
  const done = useRef(onDone)
  done.current = onDone
  useEffect(() => setLeft(seconds), [seconds])
  useEffect(() => {
    if (paused) return
    const i = window.setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000)
    return () => clearInterval(i)
  }, [paused])
  useEffect(() => { if (left === 0) done.current() }, [left])
  const c = 2 * Math.PI * 15
  return (
    <span className="flex items-center gap-3 text-soft" role="timer" aria-label={`${t('pray.reflect')}, ${t('settings.seconds', { n: left })}`}>
      <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden className="-rotate-90">
        <circle cx="18" cy="18" r="15" fill="none" stroke="var(--line)" strokeWidth="2" />
        <circle cx="18" cy="18" r="15" fill="none" stroke="var(--gold)" strokeWidth="2" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - left / seconds)} style={{ transition: 'stroke-dashoffset 1s linear' }} />
      </svg>
      <span aria-hidden>{t('pray.reflect')}</span>
    </span>
  )
}

/** A painting that appears once it is ready, never half drawn. */
function Painting({ src, alt, at }: { src: string; alt: string; at: string }) {
  const [ready, setReady] = useState(false)
  const img = useRef<HTMLImageElement>(null)
  useEffect(() => {
    let here = true
    const done = () => { if (here) setReady(true) }
    img.current!.decode().then(done, done)
    return () => { here = false }
  }, [src])
  return (
    <div className="relative grid min-h-40 place-items-center">
      {!ready && <span className="spinner spinner-late absolute size-8" />}
      <img ref={img} src={src} alt={alt} decoding="async" className="max-h-[32svh] w-full rounded-sm object-cover transition-opacity duration-500 md:max-h-[66svh]" style={{ objectPosition: at, opacity: ready ? 1 : 0 }} />
    </div>
  )
}

function Mystery({ set, decade, onNext }: { set: SetId; decade: number; onNext: () => void }) {
  const { t } = useTranslation()
  const { lang, secondLang, textScale, reflectSeconds, reducedMotion, effects, effectsVolume } = useStore((s) => s.settings)
  const mode = useStore((s) => s.session?.mode)
  const auto = useStore((s) => s.session?.auto)
  const a = ART[set][decade]
  const [title, fruit, meditation] = PACKS[lang].mysteries[set][decade]
  const verse = mysteryPassage(lang, set, decade)
  const fade = (delay: number) => ({ initial: { opacity: 0, y: reducedMotion ? 0 : 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: reducedMotion ? 0 : 0.9, delay: reducedMotion ? 0 : delay, ease: EASE } })
  return (
    <motion.div className="quiet-scroll absolute inset-0 z-10 overflow-y-auto" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : 0.6 }}>
      <div aria-hidden className="pointer-events-none fixed inset-0 bg-ground opacity-90 md:hidden" />
      <div aria-hidden className="pointer-events-none fixed inset-0 hidden md:block" style={{ background: 'linear-gradient(90deg, var(--veil) 55%, transparent 92%)' }} />
      <div className="relative flex min-h-full items-center px-5 pt-20 pb-28 md:px-10 lg:pl-[5vw]">
        <div className="grid w-full max-w-4xl items-center gap-x-10 gap-y-6 md:w-[74%] md:grid-cols-[minmax(0,0.82fr)_minmax(0,1fr)]">
          <motion.figure {...fade(0.1)}>
            <Painting key={a.file} src={artUrl(a)} alt={`${a.title}, ${a.artist}`} at={a.at} />
            <figcaption lang="en" className="mt-2 text-base leading-snug text-soft">{a.artist}{a.year && `, ${a.year}`}</figcaption>
          </motion.figure>
          <div style={{ fontSize: `${textScale}em` }}>
            <motion.p {...fade(0.25)} className="text-gold">{t(`sets.${set}`)}, {decade + 1}</motion.p>
            <motion.h2 {...fade(0.32)} className="mt-1 text-[clamp(1.9rem,3.6vw,2.9rem)]"><span className="display">{title}</span></motion.h2>
            {secondLang && <motion.p {...fade(0.36)} lang={secondLang} className="mt-1 font-serif text-[1.2em] text-soft italic">{PACKS[secondLang].mysteries[set][decade][0]}</motion.p>}
            <motion.blockquote {...fade(0.5)} className="prayer mt-5 text-[1.28em]">{verse.text}<footer className="mt-1 font-sans text-[1rem] text-soft">{verse.ref}</footer></motion.blockquote>
            {secondLang && <motion.p {...fade(0.55)} lang={secondLang} className="prayer mt-3 text-[1.1em] text-soft">{mysteryPassage(secondLang, set, decade).text}</motion.p>}
            <motion.div {...fade(0.7)} className="mt-5 border-t border-line pt-4">
              <p>{meditation}</p>
              <p className="mt-2 text-soft">{t('pray.fruit')}: <span className="text-ink">{fruit}</span></p>
            </motion.div>
            <motion.div {...fade(0.85)} className="mt-6 flex flex-wrap items-center gap-5">
              <button type="button" className="btn btn-gold" onClick={onNext}>{t('pray.continue')}</button>
              {mode === 'meditation' && <Stillness key={`${set}${decade}`} seconds={reflectSeconds} onDone={() => { if (effects) bell(effectsVolume * 0.6, 1, 392); if (auto) onNext() }} />}
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export function Session({ flat }: { flat: boolean }) {
  const { t } = useTranslation()
  const { session, paused, settings, set, next, prev, setPaused, setAuto, restart, exit, touchBead, goTo, pendingJump, clearJump, tick, open, intentions } = useStore()
  const [sheet, setSheet] = useState(false)
  const wide = useMedia('(min-width: 1080px)')
  const touch = useMedia('(hover: none) and (pointer: coarse)')
  const steps = session ? stepsOf(session) : []
  const index = session?.index ?? 0
  const step = steps[index]
  const opened = !!session?.opened
  const mystery = step?.kind === 'mystery' && opened
  const silent = session?.mode === 'silent'
  const idle = useIdle(silent ? 2200 : 4500, !paused && !sheet && opened && !mystery && pendingJump === null)
  usePrayerSound(step, index, opened)
  useWakeLock(!paused)

  useEffect(() => {
    if (paused) return
    const i = window.setInterval(() => { if (document.visibilityState === 'visible') tick(5000) }, 5000)
    return () => clearInterval(i)
  }, [paused, tick])

  // Fetch the painting of the coming mystery while the prayers before it are said.
  const coming = steps.slice(index).find((x) => x.kind === 'mystery')?.decade
  const prayed = session?.set
  useEffect(() => { if (prayed && coming != null) new Image().src = artUrl(ART[prayed][coming]) }, [prayed, coming])

  const [hint, setHint] = useState(index === 0)
  useEffect(() => { if (index > 1) setHint(false) }, [index])

  const forward = useCallback(() => { unlock(); if (next()) beadTap() }, [next])

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (sheet || e.ctrlKey || e.metaKey || e.altKey) return
      const el = e.target as HTMLElement
      if (el.closest('input, select, textarea, [role="dialog"]')) return
      const onButton = !!el.closest('button, a')
      if (e.key === 'Escape') { if (pendingJump !== null) clearJump(); else setPaused(!paused); return }
      if (e.key === ' ' && onButton) return
      if (e.key === 'ArrowUp' || e.key === ' ') { e.preventDefault(); if (!e.repeat) forward() }
      else if (e.key === 'ArrowDown') { e.preventDefault(); if (!e.repeat) prev() }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [sheet, paused, pendingJump, forward, prev, setPaused, clearJump])

  if (!session || !step) return null
  const { lang, secondLang } = settings
  const pack = PACKS[lang]
  const percent = Math.round((index / steps.length) * 100)
  const place = step.section === 'decade'
    ? (session.mode === 'single' ? t('pray.mystery', { n: session.decade + 1 }) : t('pray.decade', { n: step.decade! + 1 }))
    : t(step.section === 'opening' ? 'pray.opening' : 'pray.closing')
  const title = step.section === 'decade' ? pack.mysteries[session.set][step.decade!][0] : t(`sets.${session.set}`)
  const of = step.count ? `${step.count}/${step.section === 'opening' ? 3 : 10}` : null
  const intention = intentions.find((i) => i.id === session.intentionId)
  const fade = { opacity: idle ? 0 : 1, transition: 'opacity 0.9s', pointerEvents: idle ? 'none' : undefined } as const
  const fullscreen = () => { if (document.fullscreenElement) void document.exitFullscreen(); else void document.documentElement.requestFullscreen?.().catch(() => {}) }
  const pickNode = (node: number) => { const i = stepForNode(steps, node, index); if (i !== null) touchBead(i) }
  // After a mouse or touch press, give the keyboard back to the rosary.
  const release = (e: React.PointerEvent) => { if (e.pointerType) requestAnimationFrame(() => (document.activeElement as HTMLElement | null)?.closest?.('button')?.blur()) }
  const calm = settings.reducedMotion
  const showPanel = opened && !mystery && settings.showText

  return (
    <div className="pointer-events-none fixed inset-0 z-10 [&_button]:pointer-events-auto" onPointerUp={release}>
      <p className="sr-only" aria-live="polite">{mystery ? title : `${pack.prayers[step.prayer ?? 'sign'].title}${of ? ` ${of}` : ''}`}</p>

      {flat && !mystery && (
        <div className="absolute inset-x-0 top-20 bottom-[46svh] flex justify-center [&_g]:pointer-events-auto">
          <RosaryMap focus={step.focus} onPick={pickNode} label={t('pray.map')} className="h-full" />
        </div>
      )}

      <AnimatePresence>{mystery && <div className="pointer-events-auto" key={index}><Mystery set={session.set} decade={step.decade!} onNext={forward} /></div>}</AnimatePresence>

      <header className="absolute inset-x-0 top-0 z-20 flex items-start gap-3 px-4 pt-[max(0.75rem,var(--safe-top))] md:px-7 md:pt-5" style={fade}>
        {!mystery && (
          <div className="min-w-0 flex-1 pt-1.5 leading-snug" style={{ textShadow: '0 0 14px var(--ground), 0 0 4px var(--ground)' }}>
            <p className="text-gold">{place}</p>
            <p className="place max-w-[9.5rem] md:max-w-none">{title}</p>
          </div>
        )}
        <div className="glass ml-auto flex rounded-full">
          <button type="button" className="icon-btn" aria-pressed={settings.narration && !silent} disabled={silent} onClick={() => { unlock(); set({ narration: !settings.narration }) }} aria-label={t(settings.narration ? 'pray.stop' : 'pray.listen')} title={t(settings.narration ? 'pray.stop' : 'pray.listen')}>{settings.narration && !silent ? <SpeakerIcon /> : <MuteIcon />}</button>
          <button type="button" className="icon-btn" aria-pressed={session.auto} disabled={silent} onClick={() => setAuto(!session.auto)} aria-label={t('pray.auto')} title={t('pray.auto')}><AutoIcon /></button>
          <button type="button" className="icon-btn" onClick={() => setPaused(true)} aria-label={t('pray.pause')} title={t('pray.pause')}><PauseIcon /></button>
          {!isNative && document.fullscreenEnabled && <button type="button" className="icon-btn hidden sm:inline-grid" onClick={fullscreen} aria-label={t('pray.fullscreen')} title={t('pray.fullscreen')}><FullIcon /></button>}
          <button type="button" className="icon-btn" onClick={() => setSheet(true)} aria-label={t('nav.settings')} title={t('nav.settings')}><GearIcon /></button>
        </div>
      </header>

      {!flat && wide && !mystery && (
        <div className="absolute bottom-9 left-7 z-20 w-24" style={{ ...fade, opacity: idle ? (silent ? 0 : 0.35) : 1 }}>
          <RosaryMap focus={step.focus} label={`${t('pray.map')}, ${t('pray.progress', { n: percent })}`} className="w-full" />
        </div>
      )}

      {/* Prayer */}
      <div className="absolute inset-x-0 bottom-0 z-20 flex flex-col items-center px-3 pb-[max(1.4rem,calc(var(--safe-bottom)+0.9rem))] md:pb-7">
        <AnimatePresence>
          {pendingJump !== null && (
            <motion.div role="alertdialog" aria-label={t('pray.jump')} className="glass pointer-events-auto mb-3 flex items-center gap-3 rounded-full py-1.5 pr-1.5 pl-5" initial={{ opacity: 0, y: calm ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <span>{t('pray.jump')}</span>
              <button type="button" autoFocus className="btn btn-gold" onClick={() => goTo(pendingJump)}>{t('pray.move')}</button>
              <button type="button" className="btn btn-line" onClick={clearJump}>{t('pray.stay')}</button>
            </motion.div>
          )}
        </AnimatePresence>

        {!opened && (
          <motion.div className="glass pointer-events-auto w-full max-w-xl rounded-2xl px-7 py-7 text-center" initial={{ opacity: 0, y: calm ? 0 : 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: calm ? 0 : 1, ease: EASE }}>
            <p className="text-soft">{t('pray.intention')}</p>
            <p className="quiet-scroll mt-2 max-h-[30svh] overflow-y-auto font-serif text-[1.7rem] leading-snug break-words">{intention?.text}</p>
            <button type="button" className="btn btn-gold mt-6" onClick={() => { unlock(); open() }}>{t('prepare.begin')}</button>
          </motion.div>
        )}

        {opened && !mystery && (
          <div className={`w-full ${secondLang || settings.expanded ? 'max-w-4xl' : 'max-w-2xl'}`}>
            {showPanel && (
              <section className="glass pointer-events-auto rounded-2xl" aria-label={pack.prayers[step.prayer!].title}>
                <div className="flex items-center gap-1 pt-2 pr-2 pl-5 md:pl-7">
                  <h2 className="min-w-0 flex-1 leading-tight text-gold">{pack.prayers[step.prayer!].title}{step.virtue && <span className="text-soft"> · {t(`pray.${step.virtue}`)}</span>}</h2>
                  <span className="flex flex-none" style={fade}>
                    <button type="button" className="icon-btn !size-10 font-serif" disabled={settings.textScale <= 0.8} onClick={() => set({ textScale: Math.max(0.8, +(settings.textScale - 0.1).toFixed(2)) })} aria-label={t('pray.smaller')} title={t('pray.smaller')}><span className="text-base">A</span></button>
                    <button type="button" className="icon-btn !size-10 font-serif" disabled={settings.textScale >= 1.7} onClick={() => set({ textScale: Math.min(1.7, +(settings.textScale + 0.1).toFixed(2)) })} aria-label={t('pray.larger')} title={t('pray.larger')}><span className="text-[1.45rem] leading-none">A</span></button>
                    <button type="button" className="icon-btn !size-10" aria-expanded={settings.expanded} onClick={() => set({ expanded: !settings.expanded })} aria-label={t(settings.expanded ? 'pray.collapse' : 'pray.expand')} title={t(settings.expanded ? 'pray.collapse' : 'pray.expand')}>{settings.expanded ? <ShrinkIcon width={19} height={19} /> : <ExpandIcon width={19} height={19} />}</button>
                    <button type="button" className="icon-btn !size-10" onClick={() => set({ showText: false })} aria-label={t('pray.hideText')} title={t('pray.hideText')}><TextOffIcon width={19} height={19} /></button>
                  </span>
                </div>
                <motion.div key={`${index}-${lang}`} tabIndex={0} className={`quiet-scroll overflow-y-auto px-5 pt-1 pb-5 outline-offset-[-4px] md:px-7 ${settings.expanded ? 'max-h-[58svh]' : 'max-h-[31svh]'}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: calm ? 0 : 0.7, delay: calm ? 0 : 0.12 }}>
                  <Words step={step} lang={lang} second={secondLang} size={settings.textScale * (settings.expanded ? 1.18 : 1)} />
                </motion.div>
              </section>
            )}
            <div className="mt-2 flex items-center justify-center gap-2" style={fade}>
              <button type="button" className="icon-btn glass" onClick={() => prev()} disabled={index === 0} aria-label={t('pray.prev')} title={t('pray.prev')}><DownIcon /></button>
              <span className="min-w-20 text-center font-serif text-xl tabular-nums" style={{ textShadow: '0 0 10px var(--ground)' }}>{of ?? '·'}</span>
              <button type="button" className="icon-btn !bg-gold" style={{ color: 'var(--on-gold)' }} onClick={forward} aria-label={t('pray.next')} title={t('pray.next')}><UpIcon /></button>
              {!settings.showText && <button type="button" className="icon-btn glass" onClick={() => set({ showText: true })} aria-label={t('pray.showText')} title={t('pray.showText')}><TextIcon /></button>}
            </div>
            {hint && <p className="mt-2 text-center leading-snug text-soft" style={{ textShadow: '0 0 10px var(--ground)' }}>{t(touch ? 'pray.hintTouch' : 'pray.hint')}</p>}
          </div>
        )}
      </div>

      <div className="absolute inset-x-0 bottom-0 z-20 h-[3px] bg-line" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={t('pray.progress', { n: percent })}>
        <div className="h-full bg-gold transition-[width] duration-700" style={{ width: `${percent}%` }} />
      </div>
      {!silent && !mystery && <span className="absolute right-4 bottom-2 z-20 text-soft tabular-nums md:right-7 md:bottom-4" style={fade}>{percent}%</span>}

      <AnimatePresence>
        {paused && (
          <motion.div role="dialog" aria-modal aria-label={t('pray.paused')} className="pointer-events-auto absolute inset-0 z-40 grid place-items-center px-6 text-center backdrop-blur-md" style={{ background: 'var(--veil)' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: calm ? 0 : 0.4 }}
            onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); setPaused(false) } }}>
            <div className="w-full min-w-0">
              <h2 className="text-[2rem] sm:text-5xl"><span className="display">{t('pray.paused')}</span></h2>
              <p className="mx-auto mt-3 max-w-sm text-soft">{t('pray.pausedInfo')}</p>
              <p className="mt-5">{title}{of && `, ${of}`} · {t('pray.progress', { n: percent })}</p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <button type="button" autoFocus className="btn btn-gold" onClick={() => { unlock(); setPaused(false) }}>{t('pray.resume')}</button>
                <button type="button" className="btn btn-line" onClick={restart}>{t('pray.restart')}</button>
                <button type="button" className="btn btn-line" onClick={() => { if (document.fullscreenElement) void document.exitFullscreen(); exit() }}>{t('pray.exit')}</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="pointer-events-auto"><SettingsSheet open={sheet} onClose={() => setSheet(false)} /></div>
    </div>
  )
}
