import { lazy, Suspense } from 'react'
import { Link } from 'react-router'
import { useT } from '../../i18n/index.tsx'
import { WRAPPED_PATH } from '../wrapped/config.ts'
import { Line } from './icons.tsx'
import './landing-wrapped.css'

const Peek = lazy(() => import('../../pages/wrapped/Peek.tsx').then((m) => ({ default: m.Peek })))
const Arrow = () => <Line d="M5 12h14M13 6l6 6-6 6" size={18} width={2.4} />

export function WrappedStrip() {
  const { t: T } = useT()
  return (
    <a className="lp-strip" href="#wrapped">
      <b>{T.ui.home.wrappedTitle}</b>
      <span>
        {T.ui.home.wrappedOpen}
        <Arrow />
      </span>
    </a>
  )
}

export function WrappedBand() {
  const { t: T, lang } = useT()
  const t = T.landing
  return (
    <section id="wrapped" className="lp-wrapped">
      <div className="lp-w">
        <div className="lp-ani">
          <h2>{t.wrH}</h2>
          <p className="lp-lead">{t.wrD}</p>
          <Link className="btn btn-p lp-go lp-wrapped-go" to={`/auth?next=${WRAPPED_PATH}`}>
            {T.ui.home.wrappedOpen}
            <Arrow />
          </Link>
          <p className="lp-wrapped-note">{t.wrNote}</p>
        </div>
        <div className="lp-wrapped-cards lp-ani">
          <Suspense fallback={null}>
            <Peek lang={lang} />
          </Suspense>
        </div>
      </div>
    </section>
  )
}
