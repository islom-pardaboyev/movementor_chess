import type { GameInfo } from '../../analysis/types.ts'
import { useT } from '../../i18n/index.tsx'
import { accuracySeries, averageAccuracy, notReviewedCount, rapidRating, tally, type RowStatus } from './stats.ts'
import './GamesStats.css'
import { Odometer } from '../../motion/Odometer.tsx'

interface Props {
  games: GameInfo[]
  me: string
  statuses: Record<string, RowStatus>
  onShowTodo: () => void
}

const W = 96
const H = 40
const PAD = 4

function sparkPoints(series: number[]): [number, number][] {
  const lo = Math.min(...series)
  const hi = Math.max(...series)
  return series.map((v, i) => [
    (i / (series.length - 1)) * (W - PAD * 2) + PAD,
    hi === lo ? H / 2 : H - PAD - ((v - lo) / (hi - lo)) * (H - PAD * 2),
  ])
}

export function GamesStats({ games, me, statuses, onShowTodo }: Props) {
  const { t: T } = useT()
  const t = T.games
  const u = T.ui.games
  if (games.length === 0) return null
  const counts = tally(games, me)
  const avg = averageAccuracy(games, statuses)
  const series = accuracySeries(games, statuses)
  const points = series.length > 1 ? sparkPoints(series) : null
  const last = points?.[points.length - 1]
  const rating = rapidRating(games, me)
  const todo = notReviewedCount(games, statuses)
  const since = rating?.since ? new Date(rating.since * 1000) : null
  return (
    <section className="gm-kpis rise d1" aria-label={u.stats(games.length)}>
      <div className="card gm-kpi">
        <div className="gm-kpi-label">{u.stats(games.length)}</div>
        <div className="gm-kpi-val gm-wdl-text h num">
          <span className="win">
            <Odometer id="win" value={counts.win} />
          </span>
          <small> {t.letters[0]} · </small>
          <Odometer id="draw" value={counts.draw} />
          <small> {t.letters[1]} · </small>
          <span className="loss">
            <Odometer id="loss" value={counts.loss} />
          </span>
          <small> {t.letters[2]}</small>
        </div>
        <div className="gm-wdl" aria-hidden="true">
          {(['win', 'draw', 'loss'] as const).map(
            (o) => counts[o] > 0 && <div key={o} className={o} style={{ flex: counts[o] }} />,
          )}
        </div>
      </div>

      <div className="card gm-kpi gm-kpi-split">
        <div>
          <div className="gm-kpi-label">{u.avg}</div>
          <div className="gm-kpi-val gm-big h num accent">
            {avg !== null ? <Odometer id="avg" value={`${avg.toFixed(1)}%`} /> : '—'}
          </div>
        </div>
        {points && last && (
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
            <polyline
              points={points.map((p) => p.join(',')).join(' ')}
              fill="none"
              stroke="var(--action)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx={last[0]} cy={last[1]} r="3" fill="var(--action-hover)" />
          </svg>
        )}
      </div>

      <div className="card gm-kpi">
        <div className="gm-kpi-label">{u.rapidRating}</div>
        {rating ? (
          <div className="gm-kpi-row">
            <span className="gm-kpi-val gm-big h num">
              <Odometer id="rating" value={rating.now} />
            </span>
            {rating.delta !== null && since && (
              <span className={`gm-delta num ${rating.delta < 0 ? 'down' : 'up'}`}>
                {rating.delta < 0 ? '−' : rating.delta > 0 ? '+' : ''}
                {Math.abs(rating.delta)} {u.since(t.date(since.getDate(), since.getMonth()))}
              </span>
            )}
          </div>
        ) : (
          <div className="gm-kpi-val gm-big h">—</div>
        )}
      </div>

      <div className="card gm-kpi gm-kpi-split">
        <div>
          <div className="gm-kpi-label">{u.todoTitle}</div>
          <div className="gm-kpi-val gm-big h num">
            <Odometer id="todo" value={todo} /> <small>{u.unit}</small>
          </div>
        </div>
        {todo > 0 && (
          <button type="button" className="ed-btn ed-btn--secondary ed-btn--sm" onClick={onShowTodo}>
            {u.show}
          </button>
        )}
      </div>
    </section>
  )
}
