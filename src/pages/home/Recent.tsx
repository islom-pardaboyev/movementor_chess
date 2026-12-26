import { Link, useNavigate } from 'react-router'
import type { GameInfo } from '../../analysis/types.ts'
import { Icon } from '../../components/Icons.tsx'
import { Ribbon } from '../../components/Ribbon.tsx'
import { useT } from '../../i18n/index.tsx'
import { useAuth } from '../../lib/auth-context.tsx'
import { startReview } from '../../lib/start-review.ts'
import { notReviewedCount, opponentOf, opponentRating, outcomeOf, type RowStatus } from '../games/stats.ts'

const SHOWN = 3

interface Props {
  games: GameInfo[]
  me: string
  statuses: Record<string, RowStatus>
}

export function Recent({ games, me, statuses }: Props) {
  const { t: T } = useT()
  const t = T.ui.home
  const nav = useNavigate()
  const { user } = useAuth()
  const rest = games.slice(1, 1 + SHOWN)
  const todo = notReviewedCount(games, statuses)
  if (!rest.length) return null
  return (
    <section className="card hu-recent rise d3" aria-labelledby="hu-recent">
      <div className="hu-recent-head">
        <h2 id="hu-recent" className="h">
          {t.recent}
        </h2>
        <Link to="/games" className="hu-link h">
          {todo > 0 ? t.unreviewed(todo) : t.allGames}
          <Icon name="arrowRight" size={18} />
        </Link>
      </div>
      <ul>
        {rest.map((g) => {
          const outcome = outcomeOf(g, me)
          const acc = statuses[g.id]?.acc ?? null
          const date = new Date(g.date * 1000)
          return (
            <li key={g.id}>
              <button type="button" onClick={() => void startReview(g, user, nav, me)}>
                <span className={`hu-dot ${outcome ?? ''}`} aria-hidden="true" />
                <span className="hu-recent-who">
                  <b className="h">
                    {opponentOf(g, me)} <small className="muted num">{opponentRating(g, me) ?? '?'}</small>
                  </b>
                  <span className="muted">
                    {[outcome ? t.result[outcome] : null, g.opening].filter(Boolean).join(', ')}
                  </span>
                </span>
                <span className="hu-recent-rb" aria-hidden="true">
                  {statuses[g.id]?.wins && <Ribbon wins={statuses[g.id]!.wins!} height={40} thin label="" />}
                </span>
                <b className="h num hu-recent-acc">{acc !== null ? `${acc.toFixed(1)}%` : '—'}</b>
                <span className="muted num hu-recent-when">{T.games.date(date.getDate(), date.getMonth())}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
