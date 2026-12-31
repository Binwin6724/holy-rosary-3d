import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { bell } from '../audio/ambience'
import { PACKS } from '../locales'
import { useStore } from '../store'
import { PrepareSheet } from './Prepare'

export function Complete() {
  const { t } = useTranslation()
  const { settings: s, exit } = useStore()
  const [again, setAgain] = useState(false)
  useEffect(() => { const st = useStore.getState().settings; if (st.effects) bell(st.effectsVolume, 3) }, [])
  const rise = (delay: number) => ({ initial: { opacity: 0, y: s.reducedMotion ? 0 : 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: s.reducedMotion ? 0 : 1.6, delay: s.reducedMotion ? 0 : delay, ease: [0.22, 1, 0.36, 1] as const } })
  const prayer = PACKS[s.lang].prayers.concluding
  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col items-center justify-end px-4 pb-[max(2rem,var(--safe-bottom))] text-center md:items-end md:justify-center md:px-[6vw] md:text-left">
      <div className="pointer-events-auto w-full max-w-lg rounded-2xl p-5 md:p-0" style={{ textShadow: '0 0 18px var(--ground)' }}>
        <motion.h1 {...rise(0.8)} className="text-[clamp(2.1rem,5.5vw,3.7rem)]"><span className="display inline-block">{t('complete.peace')}</span></motion.h1>
        <motion.div {...rise(2)} className="prayer quiet-scroll mt-5 max-h-[22svh] overflow-y-auto text-[1.18rem] text-soft md:max-h-[42svh]" tabIndex={0} aria-label={prayer.title}>
          {prayer.text.split('\n').map((p) => <p key={p} className="mt-1.5">{p}</p>)}
        </motion.div>
        <motion.div {...rise(3)} className="mt-7 flex flex-wrap justify-center gap-3 md:justify-start">
          <button type="button" className="btn btn-gold" onClick={exit}>{t('complete.home')}</button>
          <button type="button" className="btn btn-line" onClick={() => setAgain(true)}>{t('complete.again')}</button>
        </motion.div>
        {s.tracking && <motion.p {...rise(3.4)} className="mt-4 text-soft">{t('complete.saved')}</motion.p>}
      </div>
      <div className="pointer-events-auto"><PrepareSheet open={again} onClose={() => setAgain(false)} /></div>
    </div>
  )
}
