import { Link } from 'react-router'
import { Icon } from '../../components/Icons.tsx'
import { StateCard } from '../../components/StateCard.tsx'
import type { Results } from '../../features/train/session.ts'
import type { Puzzle, Tally } from '../../features/train/types.ts'
import { useT } from '../../i18n/index.tsx'
import { moveNo } from '../../features/train/session.ts'
import { useTheme } from '../../lib/theme.ts'
import { Piece } from '../../pieces/Piece.tsx'
import { uciSan } from '../review/san.ts'

const STRIP = ['p', 'n', 'b', 'r', 'q'] as const

export function LoadingView() {
  const { t: T } = useT()
  const t = T.ui.train
  return (
    <div className="pr-grid" role="status" aria-label={t.loading}>
      <div className="pr-boardcol" aria-hidden="true">
        <div className="skel pr-board pr-skel-board" />
      </div>
      <section className="pr-side" aria-hidden="true">
        <div className="skel" style={{ height: 14, width: '40%' }} />
        <div className="skel" style={{ height: 30, width: '75%' }} />
        <div className="skel" style={{ height: 90 }} />
        <div className="skel" style={{ height: 48 }} />
      </section>
    </div>
  )
}

export function EmptyView() {
  const { t: T } = useT()
  const t = T.ui.train
  return (
    <>
      <StateCard kind="empty" title={t.emptyTitle} text={t.emptyText}>
        <Link to="/games" className="ed-btn ed-btn--primary">
          {t.analyse}
        </Link>
      </StateCard>
      <ol className="pr-steps">
        {t.steps.map((s, i) => (
          <li key={s} className="card">
            <b className="h">{t.step(i + 1)}</b>
            <span>{s}</span>
          </li>
        ))}
      </ol>
    </>
  )
}

interface DoneProps {
  queue: readonly Puzzle[]
  results: Results
  tally: Tally
  retry: number
  onNewSet: () => void
  onRetry: () => void
}

export function DoneView({ queue, results, tally, retry, onNewSet, onRetry }: DoneProps) {
  const { t: T } = useT()
  const t = T.ui.train
  const theme = useTheme()
  return (
    <section className="pr-finish">
      <div className="pr-strip" aria-hidden="true">
        {STRIP.map((type) => (
          <span key={type}>
            <Piece type={type} color="w" set={theme.set} finish={theme.finish} />
          </span>
        ))}
      </div>
      <div>
        <h1 className="h">{t.doneCount(tally.solved, queue.length)}</h1>
        <p className="muted">{t.doneLead}</p>
      </div>
      <ul className="card pr-rows">
        {queue.map((p) => {
          const outcome = results.get(p.id)
          const known = outcome === 'solved' || outcome === 'revealed'
          return (
            <li key={p.id} className={outcome ?? 'todo'}>
              <Icon name={outcome === 'solved' ? 'check' : 'refresh'} size={18} width={2.6} />
              <span>
                <b>
                  {moveNo(p.ply)}
                  {p.color === 'w' ? '.' : '…'} {uciSan(p.fen, p.played)}
                </b>
                {known && ` ${t.betterWas(uciSan(p.fen, p.best))}`}
              </span>
              <small>{outcome ? t.legend[outcome] : t.untouched}</small>
            </li>
          )
        })}
      </ul>
      <div className="pr-finish-actions">
        <button type="button" className="ed-btn ed-btn--primary ed-btn--lg" onClick={onNewSet}>
          {t.newSet}
        </button>
        {retry > 0 && (
          <button type="button" className="ed-btn ed-btn--secondary ed-btn--lg" onClick={onRetry}>
            {t.retry(retry)}
          </button>
        )}
        <Link to="/train" className="ed-btn ed-btn--secondary ed-btn--lg">
          {t.back}
        </Link>
      </div>
    </section>
  )
}
