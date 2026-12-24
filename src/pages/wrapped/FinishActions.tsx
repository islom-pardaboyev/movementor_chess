import { Link } from 'react-router'
import type { WrappedDict } from '../../i18n/wrapped/index.ts'
import { Glyph } from './cards/Art.tsx'
import type { Pictures } from './usePictures.tsx'

interface Props {
  t: WrappedDict
  total: number
  pictures: Pictures
  onShare: () => void
}

export function FinishActions({ t, total, pictures, onShare }: Props) {
  return (
    <>
      <button type="button" className="wr-btn wr-btn--xl" onClick={onShare}>
        <Glyph name="share" />
        {t.finish.share}
      </button>
      <div className="wr-two">
        <button
          type="button"
          className="wr-btn wr-btn--s"
          disabled={pictures.busy}
          onClick={() => pictures.saveOne('summary')}
        >
          <Glyph name="down" />
          {t.finish.download}
        </button>
        <button type="button" className="wr-btn wr-btn--s" disabled={pictures.busy} onClick={pictures.saveAll}>
          <Glyph name="all" />
          {t.finish.all}
        </button>
      </div>
      <Link className="wr-cta" to="/games">
        <span>{t.finish.look(total, t.num(total))}</span>
        <b>
          {t.finish.review}
          <Glyph name="arrow" />
        </b>
      </Link>
    </>
  )
}
