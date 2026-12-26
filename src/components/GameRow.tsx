import { useMemo, useState } from 'react'
import type { GameInfo } from '../analysis/types.ts'
import { useT } from '../i18n/index.tsx'
import { termination } from '../lib/chesscom.ts'
import { capital } from '../lib/game.ts'
import { moveList } from '../lib/pgn.ts'
import { mySide, opponentOf, opponentRating, outcomeOf, type RowStatus } from '../pages/games/stats.ts'
import { Board } from './Board.tsx'
import { MoveIcon } from './MoveIcon.tsx'
import { Ribbon } from './Ribbon.tsx'

const STAR = 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z'

function minutes(pgn: string) {
  const seconds = Number(/\[TimeControl "(\d+)(?:\+\d+)?"\]/.exec(pgn)?.[1])
  return seconds >= 60 ? Math.round(seconds / 60) : null
}

export function GameRow({
  g,
  me,
  status,
  onReview,
  fav,
  onFav,
  handoff,
}: {
  g: GameInfo
  me: string
  status?: RowStatus
  onReview: () => void
  fav: boolean
  onFav: () => void
  handoff?: boolean
}) {
  const { t: T } = useT()
  const t = T.games
  const u = T.ui.games
  const parsed = useMemo(() => {
    try {
      return moveList(g.pgn)
    } catch {
      return null
    }
  }, [g.pgn])
  const fen = parsed?.fens[parsed.fens.length - 1]
  const nMoves = parsed ? Math.ceil(parsed.moves.length / 2) : 0
  const side = mySide(g, me)
  const outcome = outcomeOf(g, me)
  const term = termination(g)
  const rating = opponentRating(g, me)
  const d = new Date(g.date * 1000)
  const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
  const reviewed = !!status?.reviewed
  const mins = minutes(g.pgn)
  const kind = `${capital(g.timeClass)}${mins ? ` ${u.minutes(mins)}` : ''}`
  const result = outcome && { win: u.youWin, draw: u.youDraw, loss: u.youLoss }[outcome]
  const [poured, setPoured] = useState(false)

  return (
    <li className={`gm-row${handoff ? ' handoff' : ''}`} data-flip={g.id}>
      <div className="gm-thumb" aria-hidden="true">
        {fen && <Board fen={fen} flipped={side === 'b'} mini label="" />}
      </div>
      <div className="gm-main">
        <p className="gm-opp">
          {opponentOf(g, me)} {rating !== undefined && <span className="num muted">{rating}</span>}
        </p>
        <p className="gm-sub">
          {result && <b className={`gm-outcome ${outcome ?? ''}`}>{result}</b>}{' '}
          <span>
            {side === 'w' ? u.sideW : u.sideB}, {kind}
          </span>
        </p>
        <p className="gm-meta">
          {[g.opening, nMoves > 0 ? t.moves(nMoves) : '', term ? t.term[term] : ''].filter(Boolean).join(', ')}
          {', '}
          <time className="num" dateTime={d.toISOString()}>
            {time}
          </time>
        </p>
      </div>
      <div className="gm-rb">
        {status?.wins ? (
          <Ribbon wins={status.wins} rows={status.rows} height={60} label={T.ui.review.graph} />
        ) : (
          status && <p className="muted">{u.noGraph}</p>
        )}
      </div>
      <div className="gm-acc">
        {status?.acc != null && <b className="h num">{status.acc.toFixed(1)}%</b>}
        {status?.bl != null && status.mi != null && (
          <span className="num">
            <MoveIcon q="blunder" size={18} label={T.review.qualities.blunder} /> {status.bl}
            <MoveIcon q="mistake" size={18} label={T.review.qualities.mistake} /> {status.mi}
          </span>
        )}
      </div>
      <div className="gm-fav">
        <button
          type="button"
          className="gm-star"
          aria-pressed={fav}
          aria-label={fav ? u.unfav : u.fav}
          title={fav ? u.unfav : u.fav}
          data-poured={poured || undefined}
          onClick={() => {
            setPoured(true)
            onFav()
          }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path className="gm-liquid" fill="currentColor" d={STAR} />
            <path d={STAR} />
          </svg>
        </button>
      </div>
      <button
        type="button"
        className={`ed-btn ed-btn--${status && !reviewed ? 'primary' : 'secondary'} gm-go`}
        data-todo={(status && !reviewed) || undefined}
        onClick={onReview}
      >
        {reviewed ? u.open : t.analyze}
      </button>
    </li>
  )
}
