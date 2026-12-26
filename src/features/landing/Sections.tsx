import { Link } from 'react-router'
import { useT } from '../../i18n/index.tsx'
import { MoveIcon } from '../../components/MoveIcon.tsx'
import { Ribbon } from '../../components/Ribbon.tsx'
import { Board } from './Board.tsx'
import { piecesAt } from './board.ts'
import { Line, Tick } from './icons.tsx'
import { terrain } from './terrain.ts'
import type { Quality } from '../../analysis/types.ts'

const GRADES: Quality[] = [
  'brilliant',
  'great',
  'tricky',
  'best',
  'excellent',
  'good',
  'book',
  'inaccuracy',
  'mistake',
  'miss',
  'blunder',
]

const RANK = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r']

export function How() {
  const { t: T } = useT()
  const t = T.landing
  return (
    <section id="how" className="lp-ivory" data-theme="light">
      <div className="lp-w lp-sec">
        <p className="lp-above">{t.above}</p>
        <h2 className="lp-ani">{t.howH}</h2>
        <ol className="lp-steps">
          <li className="lp-ani">
            <div className="lp-demo" aria-hidden="true">
              <span className="lp-typed">
                <b>your_name_1</b>
                <i />
              </span>
            </div>
            <h3>1. {t.s1}</h3>
            <p>{t.s1d}</p>
          </li>
          <li className="lp-ani">
            <div className="lp-demo lp-demo-graph" aria-hidden="true">
              <Ribbon wins={terrain.wins} rows={[terrain.rows[17]!]} ply={18} label="" height={248} />
            </div>
            <h3>2. {t.s2}</h3>
            <p>{t.s2d}</p>
          </li>
          <li className="lp-ani">
            <div className="lp-demo" aria-hidden="true">
              <div className="lp-mini">
                <Board
                  label=""
                  pieces={piecesAt(31)}
                  last={['b3', 'b8']}
                  badge={{ square: 'b8', quality: 'best' }}
                  tick={0}
                />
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
    <section id="marks" className="lp-w lp-sec">
      <h2 className="lp-ani">{t.bH}</h2>
      <p className="lp-lead lp-ani">{t.bD}</p>
      <ul className="lp-marks">
        {GRADES.map((q) => (
          <li key={q} className="lp-ani">
            <MoveIcon q={q} size={46} />
            <b>{T.review.qualities[q]}</b>
            <p>{T.home.legend[q]}</p>
          </li>
        ))}
        <li className="lp-ani lp-marks-note">
          <p>{t.bNote}</p>
        </li>
      </ul>
    </section>
  )
}

export function Compare() {
  const { t: T } = useT()
  const t = T.landing
  return (
    <section id="compare" className="lp-w lp-sec">
      <>
        <h2 className="lp-ani">{t.cH}</h2>
        <table className="lp-cmp lp-ani">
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
          <div className="lp-ani">
            <h3>{t.hH}</h3>
            <p className="lp-lead">{t.hD}</p>
          </div>
          <div className="lp-ani">
            <h3>{t.dH}</h3>
            <ul className="lp-list">
              {t.d.map((item) => (
                <li key={item}>
                  <Tick />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </>
    </section>
  )
}

export function Final() {
  const { t: T } = useT()
  const t = T.landing
  return (
    <section className="lp-ivory lp-fin" data-theme="light">
      <div className="lp-w">
        <h2 className="lp-ani">{t.fH}</h2>
        <p className="lp-lead lp-ani">{t.fD}</p>
        <Link className="btn btn-p lp-go lp-ani" to="/auth?next=/games">
          {t.fB}
          <Line d="M5 12h14M13 6l6 6-6 6" size={20} width={2.6} />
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
