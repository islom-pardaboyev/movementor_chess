import { Link } from 'react-router'
import type { GameInfo } from '../../analysis/types.ts'
import { Board } from '../../components/Board.tsx'
import { usePuzzles } from '../../features/train/usePuzzles.ts'
import { useUnsolved } from '../../features/train/useUnsolved.ts'
import { loadSolved } from '../../features/train/progress.ts'
import { useT } from '../../i18n/index.tsx'
import { Odometer } from '../../motion/Odometer.tsx'
import { accuracySeries, averageAccuracy, rapidRating, tally, type RowStatus } from '../games/stats.ts'

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
const RECENT = 7
const SERIES = 6

interface Props {
  games: GameInfo[]
  me: string
  statuses: Record<string, RowStatus>
}

export function Cards({ games, me, statuses }: Props) {
  const { t: T } = useT()
  const t = T.ui.home
  const todo = useUnsolved(true)
  const puzzles = usePuzzles()
  const solved = loadSolved()
  const next = puzzles.status === 'ready' ? puzzles.puzzles.find((p) => !solved.has(p.id)) : undefined
  const rating = rapidRating(games, me)
  const recent = games.slice(0, RECENT)
  const counts = tally(recent, me)
  const avg = averageAccuracy(games, statuses)
  const series = accuracySeries(games, statuses, SERIES)
  const lo = Math.min(...series)
  const hi = Math.max(...series)
  const spark = series
    .map((v, i) => {
      const x = (i / (series.length - 1)) * 236 + 2
      const y = hi === lo ? 30 : 55 - ((v - lo) / (hi - lo)) * 50
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join('L')
  return (
    <div className="hu-cards rise d2">
      <section className="card hu-daily" aria-labelledby="hu-daily">
        <div className="hu-daily-board" aria-hidden="true">
          <Board fen={next?.fen ?? START} flipped={next?.color === 'b'} mini coords={false} label="" />
        </div>
        <div>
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
        <h2 id="hu-rating" className="muted">
          {T.ui.games.rapidRating}
        </h2>
        <p className="hu-big">
          <b className="h num">{rating ? <Odometer id="rating" value={rating.now} /> : '—'}</b>
          {!!rating?.delta && (
            <span className={`h num hu-delta ${rating.delta < 0 ? 'down' : 'up'}`}>
              {rating.delta < 0 ? '−' : '+'}
              {Math.abs(rating.delta)}
            </span>
          )}
        </p>
        <div className="hu-stat-foot">
          <p className="num">
            <span className="muted">{t.lastN(recent.length)}</span>
            <span className="h">
              <span className="win">
                {counts.win} {T.games.letters[0]}
              </span>{' '}
              <span className="draw">
                {counts.draw} {T.games.letters[1]}
              </span>{' '}
              <span className="loss">
                {counts.loss} {T.games.letters[2]}
              </span>
            </span>
          </p>
          <div className="hu-wdl" aria-hidden="true">
            {(['win', 'draw', 'loss'] as const).map(
              (o) => counts[o] > 0 && <span key={o} className={o} style={{ flex: counts[o] }} />,
            )}
          </div>
        </div>
      </section>
      <section className="card hu-stat" aria-labelledby="hu-avg">
        <h2 id="hu-avg" className="muted">
          {t.avgTitle(series.length)}
        </h2>
        <p className="hu-big">
          <b className="h num accent">{avg !== null ? <Odometer id="avg" value={`${avg.toFixed(1)}%`} /> : '—'}</b>
        </p>
        {series.length > 1 && (
          <svg className="hu-spark" viewBox="0 0 240 60" preserveAspectRatio="none" aria-hidden="true">
            <path d={`M${spark}`} vectorEffect="non-scaling-stroke" />
          </svg>
        )}
      </section>
    </div>
  )
}
