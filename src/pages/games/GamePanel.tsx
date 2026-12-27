import { useEffect, useRef } from 'react'
import type { GameInfo } from '../../analysis/types.ts'
import { Board } from '../../components/Board.tsx'
import { useGameFacts } from '../../components/gameFacts.ts'
import { Icon } from '../../components/Icons.tsx'
import { MoveIcon } from '../../components/MoveIcon.tsx'
import { Ribbon } from '../../components/Ribbon.tsx'
import { useT } from '../../i18n/index.tsx'
import type { RowStatus } from './stats.ts'

interface Props {
  game: GameInfo
  me: string
  status: RowStatus | undefined
  onReview: () => void
  onRerun: () => void
}

function Details({ game, me, status, onReview, onRerun }: Props) {
  const { t: T } = useT()
  const u = T.ui.games
  const f = useGameFacts(game, me)
  const todo = !!status && !status.reviewed
  return (
    <>
      <div className="gm-pv-board">
        {f.fen && <Board fen={f.fen} flipped={f.side === 'b'} coords={false} label={T.ui.home.boardLabel} />}
      </div>
      <div className="gm-pv-head">
        <span className={`gm-badge ${f.outcome ?? ''}`} title={f.result}>
          {f.letter}
        </span>
        <div>
          <h2 className="h">{f.opponent}</h2>
          <p className="muted num">{f.meta}</p>
        </div>
      </div>
      <p className="gm-pv-end">{f.end}</p>
      {status?.wins && (
        <div className="gm-pv-graph">
          <Ribbon wins={status.wins} rows={status.rows} height={92} label={T.ui.review.graph} />
        </div>
      )}
      {status?.acc != null && (
        <dl className="gm-pv-facts">
          {[
            [u.accuracy, `${status.acc.toFixed(1)}%`],
            [u.blunders, status.bl ?? '—'],
            [u.mistakes, status.mi ?? '—'],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="muted">{label}</dt>
              <dd className="num">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {todo && (
        <div className="gm-pv-hint">
          <MoveIcon q="brilliant" size={30} />
          <p className="muted">{u.panelHint}</p>
        </div>
      )}
      <button type="button" className="ed-btn ed-btn--primary gm-go" data-todo={todo || undefined} onClick={onReview}>
        {status?.reviewed ? u.open : T.games.analyze}
      </button>
      {status?.reviewed && (
        <button type="button" className="ed-btn ed-btn--secondary gm-rerun" onClick={onRerun}>
          <Icon name="refresh" size={18} />
          {T.ui.review.rerun}
        </button>
      )}
    </>
  )
}

export function GamePanel(props: Props) {
  const { t: T } = useT()
  return (
    <aside className="card gm-pv" aria-label={T.ui.games.selected}>
      <Details {...props} />
    </aside>
  )
}

export function GameSheet({ onClose, ...props }: Props & { onClose: () => void }) {
  const { t: T } = useT()
  const u = T.ui.games
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = dialog.current
    el?.showModal()
    return () => el?.close()
  }, [])
  return (
    <dialog
      ref={dialog}
      className="gm-sheet"
      aria-label={u.selected}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="gm-pv">
        <button type="button" className="gm-x" aria-label={u.closePanel} onClick={onClose}>
          <Icon name="close" size={18} />
        </button>
        <Details {...props} />
      </div>
    </dialog>
  )
}
