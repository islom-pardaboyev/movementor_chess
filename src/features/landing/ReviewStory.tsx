import { useT } from '../../i18n/index.tsx'
import { Badge } from './Badge.tsx'
import { Board } from './Board.tsx'
import { evalAt, evalText, moveQuality, piecesAt, xy } from './board.ts'
import { GAME } from './game.ts'
import { Graph } from './Graph.tsx'

const PLY = 18
const PLAYED = GAME[PLY - 1]!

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
  const before = evalText(evalAt(PLY - 1))
  const after = evalText(evalAt(PLY))
  const quality = moveQuality(PLY)!
  return (
    <section className="lp-w lp-sec lp-story">
      <div className="lp-bh rv">
        <h2>{t.revH}</h2>
        <p className="lp-lead">{t.revD}</p>
      </div>
      <div className="lp-graphcard rv">
        <Graph cursor={PLY} marks />
      </div>
      <div className="lp-pair">
        <figure className="rv">
          <figcaption>
            <Badge quality={quality} />
            <span>
              <h3>{t.played}</h3>
              <span className="num">{t.playedLine(before, after)}</span>
            </span>
          </figcaption>
          <Board
            label={t.played}
            pieces={piecesAt(PLY)}
            last={[PLAYED[1], PLAYED[2]]}
            badge={{ square: PLAYED[2], quality }}
            tick={0}
          >
            <Arrow from="c3" to="b5" color="var(--q-blunder)" />
          </Board>
          <p>{t.playedD}</p>
        </figure>
        <figure className="rv">
          <figcaption>
            <Badge quality="best" />
            <span>
              <h3>{t.better}</h3>
              <span className="num">{t.betterLine(before)}</span>
            </span>
          </figcaption>
          <Board label={t.better} pieces={piecesAt(PLY - 1)} last={[]} badge={null} tick={0}>
            <Arrow from="e8" to="d8" color="var(--q-best)" />
          </Board>
          <p>{t.betterD}</p>
        </figure>
      </div>
    </section>
  )
}
