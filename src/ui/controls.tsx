import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useStore } from '../store'
import { cover } from '../three/stage'
import { CloseIcon } from './icons'

export function Slider({ label, value, min, max, step, onChange, show }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; show?: string }) {
  const id = useId()
  return (
    <div className="grid grid-cols-[1fr_auto] items-center gap-x-4">
      <label htmlFor={id} className="text-soft">{label}</label>
      {show && <output htmlFor={id} className="text-soft tabular-nums">{show}</output>}
      <input id={id} className="col-span-2" type="range" min={min} max={max} step={step} value={value} aria-valuetext={show}
        style={{ '--fill': `${((value - min) / (max - min)) * 100}%` } as React.CSSProperties} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  )
}

export function Toggle({ label, checked, onChange, disabled }: { label: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={checked} disabled={disabled} onClick={() => onChange(!checked)} className="flex min-h-11 w-full items-center justify-between gap-4 text-left disabled:opacity-50">
      <span>{label}</span>
      <span className="relative h-6 w-11 flex-none rounded-full border transition-colors duration-300" style={{ background: checked ? 'var(--gold)' : 'transparent', borderColor: checked ? 'var(--gold)' : 'var(--soft)' }}>
        <span className="absolute top-1/2 left-0.5 size-4.5 rounded-full transition-transform duration-300" style={{ background: checked ? 'var(--on-gold)' : 'var(--soft)', transform: `translate(${checked ? 20 : 0}px, -50%)` }} />
      </span>
    </button>
  )
}

/** One choice out of several, as a row of words. While `busy`, the chosen one shows that it is on its way. */
export function Choice<T extends string>({ label, options, value, onChange, busy = false }: { label: string; options: { id: T; label: string }[]; value: T; onChange: (v: T) => void; busy?: boolean }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={o.id === value} aria-busy={busy && o.id === value} onClick={() => onChange(o.id)}
          className="relative min-h-11 rounded-full border px-4 py-1.5 leading-tight transition-colors duration-300"
          style={{ borderColor: o.id === value ? 'var(--gold)' : 'var(--line)', color: o.id === value ? 'var(--gold)' : 'var(--ink)', background: o.id === value ? 'color-mix(in srgb, var(--gold) 10%, transparent)' : 'transparent' }}>
          <span className="transition-opacity duration-200" style={{ opacity: busy && o.id === value ? 0.15 : 1 }}>{o.label}</span>
          {busy && o.id === value && <span className="absolute inset-0 grid place-items-center"><span className="spinner size-5" /></span>}
        </button>
      ))}
    </div>
  )
}

const FOCUSABLE = 'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'

/** Panel sliding in from the edge; keeps keyboard focus inside and returns it on close. */
export function Sheet({ open, title, onClose, children, footer }: { open: boolean; title: string; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  const { t } = useTranslation()
  const calm = useStore((s) => s.settings.reducedMotion)
  const box = useRef<HTMLDivElement>(null)
  const close = useRef(onClose)
  close.current = onClose
  useEffect(() => {
    if (!open) return
    const before = document.activeElement as HTMLElement | null
    box.current?.focus()
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); close.current() }
      if (e.key !== 'Tab' || !box.current) return
      const all = [...box.current.querySelectorAll<HTMLElement>(FOCUSABLE)]
      const first = all[0], last = all[all.length - 1]
      if (e.shiftKey && (document.activeElement === first || document.activeElement === box.current)) { e.preventDefault(); last?.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus() }
    }
    window.addEventListener('keydown', key, true)
    return () => { window.removeEventListener('keydown', key, true); before?.focus?.() }
  }, [open])
  // On a phone the panel hides the rosary completely, so it need not be drawn.
  useEffect(() => {
    if (!open) return
    let undo: (() => void) | undefined
    const check = () => {
      const all = !!box.current && box.current.offsetWidth >= window.innerWidth
      if (all && !undo) undo = cover()
      else if (!all && undo) { undo(); undo = undefined }
    }
    const t = setTimeout(check, 500)
    window.addEventListener('resize', check)
    return () => { clearTimeout(t); window.removeEventListener('resize', check); undo?.() }
  }, [open])
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex justify-end" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: calm ? 0 : 0.3 }}>
          <div className="absolute inset-0 bg-black/45" onClick={onClose} />
          <motion.div ref={box} role="dialog" aria-modal aria-label={title} tabIndex={-1}
            className="relative flex h-full w-full max-w-md flex-col border-l border-line outline-none" style={{ background: 'var(--solid)' }}
            initial={{ x: calm ? 0 : 48 }} animate={{ x: 0 }} exit={{ x: calm ? 0 : 48 }} transition={{ duration: calm ? 0 : 0.4, ease: [0.22, 1, 0.36, 1] }}>
            <header className="flex items-center justify-between gap-4 px-6 pt-[max(1rem,var(--safe-top))] pb-3">
              <h2 className="text-[1.75rem]"><span className="display">{title}</span></h2>
              <button type="button" className="icon-btn -mr-2" onClick={onClose} aria-label={t('settings.close')}><CloseIcon /></button>
            </header>
            <div className="quiet-scroll flex-1 overflow-y-auto px-6 pb-8">{children}</div>
            {footer && <footer className="border-t border-line px-6 pt-4 pb-[max(1rem,var(--safe-bottom))]">{footer}</footer>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
