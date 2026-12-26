import { useState } from 'react'
import { MoveIcon } from '../../components/MoveIcon.tsx'
import { Ribbon } from '../../components/Ribbon.tsx'
import { useT } from '../../i18n/index.tsx'
import { Board } from './Board.tsx'
import { evalAt, evalText, moveQuality, piecesAt, xy } from './board.ts'
import { BEST_SQUARES, GAME } from './game.ts'
import { terrain } from './terrain.ts'

const TURNING = 18

function Arrow({ from, to, color }: { from: string; to: string; color: string }) {
  const [x1, y1] = xy(from).map((v) => v + 0.5) as [number, number]
  const [x2, y2] = xy(to).map((v) => v + 0.5) as [number, number]
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI
  const length = Math.hypot(x2 - x1, y2 - y1)
  return (
    <svg className="arr" viewBox="0 0 8 8" aria-hidden="true" style={{ color }}>
      <g transform={`translate(${x1} ${y1}) rotate(${angle})`}>
        <path d={`M.3 -.09H${length - 0.45}V-.28L${length} 0L${length - 0.45} .28V.09H.3Z`} fill="currentColor" />
      </g>
    </svg>
  )
}

export function ReviewStory() {
  const { t: T } = useT()
  const t = T.landing
  const [ply, setPly] = useState(TURNING)
  const [san, from, to, , , bestSan] = GAME[ply - 1]!
  const quality = moveQuality(ply)!
  const best = BEST_SQUARES[ply - 1]!
  const no = `${Math.ceil(ply / 2)}${ply % 2 ? '. ' : '… '}`
  const before = evalText(evalAt(ply - 1))
  const same = bestSan === san
  const turning = ply === TURNING
  const played = ply % 2 ? t.playedW : t.played
  return (
    <section className="lp-w lp-sec">
      <h2 className="lp-ani">{t.revH}</h2>
      <p className="lp-lead lp-ani">{t.revD}</p>
      <div className="lp-graphcard lp-ani">
        <Ribbon
          wins={terrain.wins}
          rows={terrain.rows}
          ply={ply}
          label={t.revH}
          height={190}
          onSelect={(p) => setPly(Math.max(1, p))}
        />
      </div>
      <div className="lp-pair">
        <figure className="lp-ani">
          <figcaption>
            <MoveIcon q={quality} size={44} />
            <span>
              <b>{played}</b>
              <span className="num">{t.playedLine(no + san, before, evalText(evalAt(ply)))}</span>
            </span>
          </figcaption>
          <Board
            coords
            label={played}
            pieces={piecesAt(ply)}
            last={[from, to]}
            badge={{ square: to, quality }}
            tick={ply}
          >
            {turning && <Arrow from="c3" to="b5" color="var(--q-blunder)" />}
          </Board>
          <p>{turning ? t.playedD : T.home.legend[quality]}</p>
        </figure>
        <figure className="lp-ani">
          <figcaption>
            <MoveIcon q="best" size={44} />
            <span>
              <b>{t.better}</b>
              <span className="num">{same ? t.sameLine(no + san) : t.betterLine(no + bestSan, before)}</span>
            </span>
          </figcaption>
          <Board coords label={t.better} pieces={piecesAt(ply - 1)} last={[]} badge={null} tick={0}>
            <Arrow from={best.slice(0, 2)} to={best.slice(2)} color="var(--q-best)" />
          </Board>
          <p>{turning ? t.betterD : same ? t.sameD : t.otherD}</p>
        </figure>
      </div>
    </section>
  )
}
