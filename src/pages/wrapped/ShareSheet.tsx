import { useEffect, useRef } from 'react'
import type { CardId, WrappedData } from '../../features/wrapped/types.ts'
import type { Lang } from '../../i18n/context.ts'
import type { WrappedDict } from '../../i18n/wrapped/index.ts'
import { Stroke } from './icons.tsx'
import { Card } from './cards/Card.tsx'
import type { Pictures } from './usePictures.tsx'

interface Props {
  id: CardId
  d: WrappedData
  t: WrappedDict
  lang: Lang
  pictures: Pictures
  onClose: () => void
}

export function ShareSheet({ id, d, t, lang, pictures, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const { make } = pictures

  useEffect(() => {
    const el = dialog.current
    el?.showModal()
    return () => el?.close()
  }, [])
  useEffect(() => {
    make(id).catch(() => {})
  }, [make, id])

  return (
    <dialog
      ref={dialog}
      className="ws-sheet"
      aria-label={t.ui.shareCard}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => e.target === dialog.current && onClose()}
    >
      <div className="ws-shr">
        <div className="ws-shp" aria-hidden="true">
          <Card id={id} d={d} lang={lang} still />
        </div>
        <div className="ws-sht">
          <button type="button" className="ws-shx" aria-label={t.ui.close} onClick={onClose}>
            <Stroke name="close" />
          </button>
          <h2>{t.ui.shareCard}</h2>
          <p className="ws-note" role="status">
            {pictures.busy ? t.ui.making : t.ui.size}
          </p>
          <button
            type="button"
            className="ed-btn ed-btn--primary"
            disabled={pictures.busy}
            onClick={() => pictures.shareOne(id)}
          >
            <Stroke name="share" />
            {t.ui.share}
          </button>
          <button
            type="button"
            className="ed-btn ed-btn--secondary"
            disabled={pictures.busy}
            onClick={() => pictures.saveOne(id)}
          >
            {t.ui.download}
          </button>
          <button type="button" className="ed-btn ed-btn--secondary" onClick={pictures.copyLink}>
            <Stroke name="copy" />
            {t.ui.copy}
          </button>
        </div>
      </div>
      {pictures.note}
    </dialog>
  )
}
