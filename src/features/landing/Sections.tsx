import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { useT } from '../../i18n/index.tsx'
import { Badge } from './Badge.tsx'
import { Board } from './Board.tsx'
import { piecesAt } from './board.ts'
import { Graph } from './Graph.tsx'
import { Tick } from './icons.tsx'
import { MARKS } from './marks.ts'
import type { Quality } from '../../analysis/types.ts'

const delay = (s: number) => ({ '--d': `${s}s` }) as CSSProperties

const RANK = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r']

export function How() {
  const { t: T } = useT()
  const t = T.landing
  return (
    <section id="how" className="lp-deep">
      <div className="lp-w lp-sec">
        <h2 className="rv">{t.howH}</h2>
        <ol className="lp-steps">
          <li className="rv">
            <div className="lp-demo" aria-hidden="true">
              <span className="lp-fake">your_name_1</span>
              <span className="btn btn-p">{t.cta}</span>
            </div>
            <h3>1. {t.s1}</h3>
            <p>{t.s1d}</p>
          </li>
          <li className="rv" style={delay(0.12)}>
            <div className="lp-demo" aria-hidden="true">
              <Graph />
            </div>
            <h3>2. {t.s2}</h3>
            <p>{t.s2d}</p>
          </li>
          <li className="rv" style={delay(0.24)}>
            <div className="lp-demo" aria-hidden="true">
              <div className="lp-mini">
                <Board label="" pieces={piecesAt(17)} last={[]} badge={null} tick={0} />
              </div>
            </div>
            <h3>3. {t.s3}</h3>
            <p>{t.s3d}</p>
          </li>
        </ol>
      </div>
    </section>
  )
}

export function Grades() {
  const { t: T } = useT()
  const t = T.landing
  return (
    <section id="marks" className="lp-deep">
      <div className="lp-w lp-sec">
        <div className="lp-bh rv">
          <h2>{t.bH}</h2>
          <p className="lp-lead">{t.bD}</p>
        </div>
        <ul className="lp-marks rv">
          {(Object.keys(MARKS) as Quality[]).map((q) => (
            <li key={q}>
              <Badge quality={q} />
              <h3>{T.review.qualities[q]}</h3>
              <p>{T.home.legend[q]}</p>
            </li>
          ))}
          <li className="lp-marks-note">
            <h3>{t.bNote}</h3>
          </li>
        </ul>
      </div>
    </section>
  )
}

export function Compare() {
  const { t: T } = useT()
  const t = T.landing
  return (
    <section id="compare" className="lp-deep">
      <div className="lp-w lp-sec">
        <h2 className="rv">{t.cH}</h2>
        <table className="lp-cmp rv">
          <thead>
            <tr>
              <th scope="col">
                <span className="sr-only">{t.navCmp}</span>
              </th>
              <th scope="col">Chess.com</th>
              <th scope="col" className="us">
                MoveMentor, {t.cFree}
              </th>
            </tr>
          </thead>
          <tbody>
            {t.rows.map(([what, them, us]) => (
              <tr key={what}>
                <th scope="row">{what}</th>
                <td>{them}</td>
                <td className="us">
                  <span>
                    <Tick />
                    {us}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="lp-note">{t.cD}</p>
        <div className="lp-two">
          <div className="rv">
            <h3>{t.hH}</h3>
            <p className="lp-soft">{t.hD}</p>
          </div>
          <div className="rv" style={delay(0.1)}>
            <h3>{t.dH}</h3>
            <ul className="lp-list lp-soft">
              {t.d.map((item) => (
                <li key={item}>
                  <Tick />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Final() {
  const { t: T } = useT()
  const t = T.landing
  return (
    <section className="lp-fin">
      <div className="lp-w rv">
        <h2>{t.fH}</h2>
        <p>{t.fD}</p>
        <Link className="btn btn-p btn-lg" to="/auth?next=/games">
          {t.fB}
        </Link>
      </div>
      <div className="lp-rank" aria-hidden="true">
        {RANK.map((p, i) => (
          <i key={i}>
            <span className={`pc pc-w${p}`} />
          </i>
        ))}
      </div>
    </section>
  )
}
