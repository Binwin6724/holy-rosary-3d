import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cloudAvailable, deleteCloud, loadGoogle, signIn, signOut, syncNow, useCloud } from '../cloud'

const GoogleMark = () => (
  <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden>
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
)

export function GoogleCard() {
  const { t } = useTranslation()
  const { on, email, dirty, busy, failed } = useCloud()
  const [asking, setAsking] = useState<'out' | 'delete' | null>(null)
  useEffect(() => { if (cloudAvailable) loadGoogle().catch(() => {}) }, [])
  useEffect(() => { if (!on) setAsking(null) }, [on])
  if (!cloudAvailable) return null
  const link = 'min-h-11 text-left text-soft hover:underline disabled:opacity-50'
  return (
    <section className="rounded-2xl border border-line p-5 md:p-6" aria-busy={busy}>
      {!on ? (
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
          <div className="min-w-0 flex-1 basis-72"><h2 className="text-xl">{t('google.title')}</h2><p className="mt-1 text-soft">{t('google.info')}</p></div>
          <button type="button" disabled={busy} onClick={() => void signIn()} className="btn border border-[#747775] bg-white text-[#1f1f1f]">{busy ? <span className="spinner size-[18px]" /> : <GoogleMark />}{t('google.signIn')}</button>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
            <div className="min-w-0"><p role="status" className="flex items-center gap-2.5 text-xl">{busy && <span className="spinner size-5 flex-none" />}{t(busy ? 'google.busy' : dirty ? 'google.waiting' : 'google.saved')}</p>{email && <p className="break-all text-soft">{email}</p>}</div>
            {!asking && (
              <div className="flex flex-wrap items-center gap-x-6">
                {(dirty || failed) && <button type="button" disabled={busy} className="btn btn-gold" onClick={() => void syncNow()}>{t('google.sync')}</button>}
                <button type="button" className={link} onClick={() => setAsking('out')}>{t('google.signOut')}</button>
                <button type="button" className={link} onClick={() => setAsking('delete')}>{t('google.deleteCloud')}</button>
              </div>
            )}
          </div>
          {asking === 'out' && (
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" disabled={busy} className="btn btn-gold" onClick={() => void signOut(false)}>{t('google.keep')}</button>
              <button type="button" disabled={busy} className="btn btn-line" onClick={() => void signOut(true)}>{t('google.removeLocal')}</button>
              <button type="button" className="btn btn-line" onClick={() => setAsking(null)}>{t('intentions.cancel')}</button>
            </div>
          )}
          {asking === 'delete' && (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <p>{t('google.confirmCloud')}</p>
              <button type="button" disabled={busy} className="btn btn-gold" onClick={() => void deleteCloud()}>{t('intentions.remove')}</button>
              <button type="button" className="btn btn-line" onClick={() => setAsking(null)}>{t('intentions.cancel')}</button>
            </div>
          )}
        </>
      )}
      {failed && <p role="alert" className="mt-3 text-gold">{t('google.failed')}</p>}
    </section>
  )
}
