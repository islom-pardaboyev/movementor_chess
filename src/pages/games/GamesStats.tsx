import type { GameInfo } from '../../analysis/types.ts'
import { useT } from '../../i18n/index.tsx'
import { averageAccuracy, notReviewedCount, rapidRating, tally, type RowStatus } from './stats.ts'
import './GamesStats.css'
import { Odometer } from '../../motion/Odometer.tsx'

interface Props {
  games: GameInfo[]
  me: string
  statuses: Record<string, RowStatus>
  onShowTodo: () => void
}

export function GamesStats({ games, me, statuses, onShowTodo }: Props) {
  const { t: T } = useT()
  const t = T.games
  const u = T.ui.games
  if (games.length === 0) return null
  const counts = tally(games, me)
  const avg = averageAccuracy(games, statuses)
  const rating = rapidRating(games, me)
  const todo = notReviewedCount(games, statuses)
  const since = rating?.since ? new Date(rating.since * 1000) : null
  return (
    <section className="card gm-kpis rise d1" aria-label={u.stats(games.length)}>
      <div className="gm-kpi">
        <div className="gm-kpi-label">{u.stats(games.length)}</div>
        <div className="gm-kpi-val gm-wdl-text h num">
          {(['win', 'draw', 'loss'] as const).map((o, i) => (
            <span key={o} className={o}>
              <Odometer id={o} value={counts[o]} /> {t.letters[i]}
            </span>
          ))}
        </div>
        <div className="gm-wdl" aria-hidden="true">
          {(['win', 'draw', 'loss'] as const).map(
            (o) => counts[o] > 0 && <div key={o} className={o} style={{ flex: counts[o] }} />,
          )}
        </div>
      </div>

      <div className="gm-kpi gm-kpi-split">
        <div>
          <div className="gm-kpi-label">{u.avg}</div>
          <div className="gm-kpi-val gm-big h num accent">
            {avg !== null ? <Odometer id="avg" value={`${avg.toFixed(1)}%`} /> : '—'}
          </div>
        </div>
      </div>

      <div className="gm-kpi">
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

      <div className="gm-kpi gm-kpi-split">
        <div>
          <div className="gm-kpi-label">{u.todoTitle}</div>
          <div className="gm-kpi-val gm-big h num">
            <Odometer id="todo" value={todo} />
          </div>
        </div>
        {todo > 0 && (
          <button type="button" className="gm-show h" onClick={onShowTodo}>
            {u.show}
          </button>
        )}
      </div>
    </section>
  )
}
