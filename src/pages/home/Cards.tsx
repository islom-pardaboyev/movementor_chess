import { Link } from 'react-router'
import type { GameInfo } from '../../analysis/types.ts'
import { Board } from '../../components/Board.tsx'
import { usePuzzles } from '../../features/train/usePuzzles.ts'
import { useUnsolved } from '../../features/train/useUnsolved.ts'
import { loadSolved } from '../../features/train/progress.ts'
import { useT } from '../../i18n/index.tsx'
import { shortDate } from '../../lib/dates.ts'
import { Odometer } from '../../motion/Odometer.tsx'
import { accuracySeries, averageAccuracy, outcomeOf, rapidRating, tally, type RowStatus } from '../games/stats.ts'

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
const RECENT = 7
const SERIES = 6
const FAN = 3

interface Props {
  games: GameInfo[]
  me: string
  statuses: Record<string, RowStatus>
}

export function Cards({ games, me, statuses }: Props) {
  const { t: T, lang } = useT()
  const t = T.ui.home
  const todo = useUnsolved(true)
  const puzzles = usePuzzles()
  const solved = loadSolved()
  const next = puzzles.status === 'ready' ? puzzles.puzzles.filter((p) => !solved.has(p.id)).slice(0, FAN) : []
  const rating = rapidRating(games, me)
  const recent = games.slice(0, RECENT)
  const counts = tally(recent, me)
  const avg = averageAccuracy(games, statuses)
  const series = accuracySeries(games, statuses, SERIES)
  const lo = Math.min(...series)
  const hi = Math.max(...series)
  const points = series.map((v, i) => ({
    x: 2 + (i / (series.length - 1)) * 96,
    y: hi === lo ? 50 : 88 - ((v - lo) / (hi - lo)) * 76,
  }))
  const line = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join('L')
  const tip = points.at(-1)
  return (
    <div className="hu-cards rise d2">
      <section className="card hu-daily" aria-labelledby="hu-daily">
        <div className="hu-fan" aria-hidden="true">
          {Array.from({ length: FAN }, (_, i) => (
            <div key={i}>
              <Board fen={next[i]?.fen ?? START} flipped={next[i]?.color === 'b'} mini coords={false} label="" />
            </div>
          ))}
        </div>
        <div className="hu-daily-text">
          <h2 id="hu-daily" className="h" aria-busy={todo === null}>
            {todo === null ? (
              <span className="skel hu-skel-title" role="img" aria-label={T.games.loading} />
            ) : todo > 0 ? (
              t.waiting(todo)
            ) : (
              t.allDone
            )}
          </h2>
          <p className="muted">{todo === 0 ? t.allDoneText : t.dailyText}</p>
          <Link to="/train/mistakes" className="ed-btn ed-btn--secondary">
            {t.startTraining}
          </Link>
        </div>
      </section>
      <section className="card hu-stat" aria-labelledby="hu-rating">
        <h2 id="hu-rating">{T.ui.games.rapidRating}</h2>
        <p className="hu-big">
          <b className="h num">{rating ? <Odometer id="rating" value={rating.now} /> : '—'}</b>
          {!!rating?.delta && (
            <span className={`h num hu-delta ${rating.delta < 0 ? 'down' : 'up'}`}>
              {rating.delta < 0 ? '−' : '+'}
              {Math.abs(rating.delta)}
            </span>
          )}
        </p>
        {!!rating?.since && <p className="muted">{t.since(shortDate(rating.since * 1000, lang))}</p>}
        {recent.length > 0 && (
          <div className="hu-stat-foot">
            <div
              className="hu-form-row"
              role="img"
              aria-label={`${t.lastN(recent.length)}: ${counts.win} ${T.games.letters[0]}, ${counts.draw} ${T.games.letters[1]}, ${counts.loss} ${T.games.letters[2]}`}
            >
              {[...recent].reverse().map((g) => {
                const o = outcomeOf(g, me) ?? 'draw'
                return (
                  <span key={g.id} className={`hu-r ${o}`}>
                    {T.games.letters[o === 'win' ? 0 : o === 'draw' ? 1 : 2]}
                  </span>
                )
              })}
            </div>
            <p className="muted">{t.newest(recent.length)}</p>
          </div>
        )}
      </section>
      <section className="card hu-stat" aria-labelledby="hu-avg">
        <h2 id="hu-avg">{t.avgAccuracy}</h2>
        <p className="hu-big">
          <b className="h num accent">{avg !== null ? <Odometer id="avg" value={`${avg.toFixed(1)}%`} /> : '—'}</b>
        </p>
        <p className="muted">{t.acrossAll}</p>
        {series.length > 1 && tip && (
          <div className="hu-spark" aria-hidden="true">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none">
              <path className="area" d={`M${line}L98,100L2,100Z`} />
              <path className="line" d={`M${line}`} vectorEffect="non-scaling-stroke" />
            </svg>
            <span style={{ left: `${tip.x}%`, top: `${tip.y}%` }} />
          </div>
        )}
      </section>
    </div>
  )
}
