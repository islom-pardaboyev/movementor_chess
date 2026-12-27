import { useState } from 'react'
import type { GameInfo } from '../analysis/types.ts'
import { useT } from '../i18n/index.tsx'
import type { RowStatus } from '../pages/games/stats.ts'
import { Board } from './Board.tsx'
import { useGameFacts } from './gameFacts.ts'
import { MoveIcon } from './MoveIcon.tsx'

const STAR = 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z'

export function GameRow({
  g,
  me,
  status,
  selected,
  onSelect,
  fav,
  onFav,
  handoff,
}: {
  g: GameInfo
  me: string
  status?: RowStatus
  selected: boolean
  onSelect: () => void
  fav: boolean
  onFav: () => void
  handoff?: boolean
}) {
  const { t: T } = useT()
  const u = T.ui.games
  const f = useGameFacts(g, me)
  const [poured, setPoured] = useState(false)

  return (
    <li className={`gm-row${handoff ? ' handoff' : ''}${selected ? ' on' : ''}`} data-flip={g.id}>
      <button
        type="button"
        className="gm-hit"
        data-game={g.id}
        aria-pressed={selected}
        aria-label={[f.result, f.opponent].filter(Boolean).join(' ')}
        onClick={onSelect}
      />
      <span className={`gm-badge ${f.outcome ?? ''}`} aria-hidden="true">
        {f.letter}
      </span>
      <div className="gm-thumb" aria-hidden="true">
        {f.fen && <Board fen={f.fen} flipped={f.side === 'b'} mini label="" />}
      </div>
      <div className="gm-main">
        <p className="gm-opp">
          {f.opponent} {f.rating !== undefined && <span className="num muted">{f.rating}</span>}
        </p>
        <p className="gm-meta">{g.opening}</p>
        <p className="gm-meta num">{f.meta}</p>
      </div>
      <div className="gm-acc">
        {status?.acc != null ? (
          <b className="h num">{status.acc.toFixed(1)}%</b>
        ) : (
          status && !status.reviewed && <span className="gm-raw muted">{T.ui.home.notReviewed}</span>
        )}
        {status?.bl != null && status.mi != null && (
          <span className="gm-counts num">
            <MoveIcon q="blunder" size={20} label={T.review.qualities.blunder} /> {status.bl}
            <MoveIcon q="mistake" size={20} label={T.review.qualities.mistake} /> {status.mi}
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
    </li>
  )
}
