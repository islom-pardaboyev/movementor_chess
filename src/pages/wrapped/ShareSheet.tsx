import { useEffect, useRef } from 'react'
import type { CardId, WrappedData } from '../../features/wrapped/types.ts'
import type { Lang } from '../../i18n/context.ts'
import type { WrappedDict } from '../../i18n/wrapped/index.ts'
import { Glyph } from './cards/Art.tsx'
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
      className="wr wr-sheet"
      aria-label={t.ui.shareCard}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => e.target === dialog.current && onClose()}
    >
      <div className="wr-sheet__b">
        <div className="wr-sheet__p" aria-hidden="true">
          <Card id={id} d={d} lang={lang} share />
        </div>
        <div className="wr-sheet__t">
          <h2 className="wr-side__h">{t.ui.shareCard}</h2>
          <p className="wr-side__p">{t.ui.size}</p>
          <button
            type="button"
            className="wr-btn wr-btn--xl"
            disabled={pictures.busy}
            onClick={() => pictures.shareOne(id)}
          >
            <Glyph name="share" />
            {t.ui.share}
          </button>
          <button
            type="button"
            className="wr-btn wr-btn--s"
            disabled={pictures.busy}
            onClick={() => pictures.saveOne(id)}
          >
            <Glyph name="down" />
            {t.finish.download}
          </button>
          <button type="button" className="wr-btn wr-btn--s" onClick={pictures.copyLink}>
            <Glyph name="link" />
            {t.ui.copy}
          </button>
        </div>
        <button type="button" className="wr-pbtn wr-sheet__x" aria-label={t.ui.close} onClick={onClose}>
          <Glyph name="close" />
        </button>
      </div>
      {pictures.note}
    </dialog>
  )
}
