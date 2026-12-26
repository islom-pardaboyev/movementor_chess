import { useEffect, useRef, useState } from 'react'
import { BrandMark, BrandName } from '../../components/BrandMark.tsx'
import { LineIcon } from '../../components/LineIcon.tsx'
import { useT } from '../../i18n/index.tsx'
import { LinkRow } from './LinkRow.tsx'
import { SystemPage } from './SystemPage.tsx'

export function OfflineNotice() {
  const { t: T } = useT()
  const [offline, setOffline] = useState(() => !navigator.onLine)
  const [busy, setBusy] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const update = () => setOffline(!navigator.onLine)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])
  useEffect(() => {
    if (offline) dialog.current?.showModal()
  }, [offline])

  async function retry() {
    setBusy(true)
    try {
      await fetch('/', { method: 'HEAD', cache: 'no-store' })
      setOffline(false)
    } catch {}
    setBusy(false)
  }

  if (!offline) return null
  const O = T.offline
  return (
    <dialog ref={dialog} className="off" aria-labelledby="off-title" onCancel={(e) => e.preventDefault()}>
      <SystemPage
        brand={
          <span className="sys-brand">
            <BrandMark className="brand-mark" />
            <BrandName className="brand-name" />
          </span>
        }
        art={<LinkRow label={O.link} you={O.you} />}
        titleId="off-title"
        title={O.title}
        text={O.text}
      >
        <p className="sys-pill" role="status">
          <span className="off-dot" />
          {busy ? O.checking : O.waiting}
        </p>
        <div className="sys-actions">
          <button type="button" className="ed-btn ed-btn--primary" disabled={busy} onClick={() => void retry()}>
            <LineIcon name={busy ? 'spinner' : 'refresh'} size={20} />
            {O.retry}
          </button>
        </div>
        <p className="sys-note">{O.safe}</p>
      </SystemPage>
    </dialog>
  )
}
