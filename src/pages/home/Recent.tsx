import { useMemo } from 'react'
import { Link } from 'react-router'
import type { GameInfo } from '../../analysis/types.ts'
import { Board } from '../../components/Board.tsx'
import { Icon } from '../../components/Icons.tsx'
import { Ribbon } from '../../components/Ribbon.tsx'
import { useT } from '../../i18n/index.tsx'
import { moveList } from '../../lib/pgn.ts'
import { mySide, notReviewedCount, opponentOf, opponentRating, outcomeOf, type RowStatus } from '../games/stats.ts'

export const RECENT_SHOWN = 4

interface Props {
  games: GameInfo[]
  me: string
  statuses: Record<string, RowStatus>
  selected: string
  onSelect: (id: string) => void
}

function Final({ pgn, flipped }: { pgn: string; flipped: boolean }) {
  const fen = useMemo(() => {
    try {
      return moveList(pgn).fens.at(-1)
    } catch {
      return undefined
    }
  }, [pgn])
  return <span className="hu-mini">{fen && <Board fen={fen} flipped={flipped} mini coords={false} label="" />}</span>
}

export function Recent({ games, me, statuses, selected, onSelect }: Props) {
  const { t: T } = useT()
  const t = T.ui.home
  const todo = notReviewedCount(games, statuses)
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
        {games.slice(0, RECENT_SHOWN).map((g) => {
          const outcome = outcomeOf(g, me) ?? 'draw'
          const status = statuses[g.id]
          const acc = status?.acc ?? null
          return (
            <li key={g.id}>
              <button type="button" aria-pressed={g.id === selected} onClick={() => onSelect(g.id)}>
                <span className={`hu-r ${outcome}`}>
                  {T.games.letters[outcome === 'win' ? 0 : outcome === 'draw' ? 1 : 2]}
                </span>
                <Final pgn={g.pgn} flipped={mySide(g, me) === 'b'} />
                <span className="hu-recent-who">
                  <b className="h">
                    {opponentOf(g, me)} <small className="muted num">{opponentRating(g, me) ?? '?'}</small>
                  </b>
                  <span className="muted">{g.opening}</span>
                </span>
                {status?.wins && (
                  <span className="hu-recent-rb" aria-hidden="true">
                    <Ribbon wins={status.wins} height={40} thin label="" />
                  </span>
                )}
                <b className="h num hu-recent-acc">
                  {acc !== null ? `${acc.toFixed(1)}%` : status && !status.reviewed ? t.notReviewed : '—'}
                </b>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
