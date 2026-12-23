import { chanceAt, moveQuality, PLIES } from './board.ts'
import { GAME } from './game.ts'
import { MARKS } from './marks.ts'

const GX = (i: number) => (i / PLIES) * 100
const GY = (i: number) => 100 - chanceAt(i)
const AREA = `M0 100${Array.from({ length: PLIES + 1 }, (_, i) => `L${GX(i).toFixed(2)} ${GY(i).toFixed(2)}`).join('')}L100 100Z`
const DOTS = GAME.flatMap((_, i) => {
  const q = moveQuality(i + 1)!
  return q === 'mistake' ? [{ ply: i + 1, q }] : []
})

export function Graph({ cursor, marks }: { cursor?: number; marks?: boolean }) {
  return (
    <div className="lp-graph" aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <path className="area" d={AREA} />
        <path className="mid" d="M0 50H100" />
      </svg>
      {marks &&
        DOTS.map((d) => (
          <i
            key={d.ply}
            className="dot"
            style={{
              left: `${GX(d.ply)}%`,
              top: `${Math.max(9, Math.min(91, GY(d.ply)))}%`,
              background: `var(--q-${d.q})`,
            }}
          >
            {MARKS[d.q]}
          </i>
        ))}
      {cursor !== undefined && <i className="cur" style={{ left: `${GX(cursor)}%` }} />}
    </div>
  )
}
