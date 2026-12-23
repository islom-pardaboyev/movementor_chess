import { useEffect, useState, type CSSProperties } from 'react'
import { useT } from '../i18n/index.tsx'
import { BOARDS, type Theme } from '../pieces/catalog.ts'
import { Piece } from '../pieces/Piece.tsx'
import { WinModal, type WinStats } from './WinModal.tsx'
import './GameEnd.css'

interface Props {
  winner: 'w' | 'b' | null
  me: 'w' | 'b' | null
  winnerName: string
  loserName: string
  mate: boolean
  reason: string
  stats?: WinStats | null
  theme: Theme
  onSummary?: () => void
}

export function GameEnd({ winner, me, winnerName, loserName, mate, reason, stats, theme, onSummary }: Props) {
  const { t: T } = useT()
  const t = T.ui.review
  const [open, setOpen] = useState(true)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  if (!open) return null

  const kind = !winner ? 'draw' : !me ? 'neutral' : me === winner ? 'won' : 'lost'
  const title = {
    draw: t.endDraw,
    won: t.endWon,
    lost: t.endLost,
    neutral: mate ? t.mate : t.endOver,
  }[kind]
  const line = [reason, kind === 'neutral' ? t.mateWon(winnerName) : ''].filter(Boolean).join(' · ')
  if (kind === 'won')
    return (
      <WinModal
        color={winner!}
        reason={reason}
        opponent={loserName}
        stats={stats}
        theme={theme}
        onSummary={onSummary}
        onClose={() => setOpen(false)}
      />
    )
  const board = BOARDS[theme.board]!
  const king = (color: 'w' | 'b', place: string) => (
    <span className={`end-fig ${place}`}>
      <Piece type="k" color={color} set={theme.set} finish={theme.finish} />
    </span>
  )
  return (
    <div className={`end ${kind}`} onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
      <div className="end-card">
        <div
          className="end-scene"
          style={{ '--end-light': board.light, '--end-dark': board.dark } as CSSProperties}
          aria-hidden="true"
        >
          {king(winner ?? 'w', 'left')}
          {king(winner === 'b' ? 'w' : 'b', winner ? 'right fallen' : 'right')}
        </div>
        <div className="end-body">
          <div className="end-text" role="status">
            <b className="h end-title">{title}</b>
            {line && <span className="end-line">{line}</span>}
          </div>
          <span className="end-score h num">{!winner ? '½ – ½' : winner === 'w' ? '1 – 0' : '0 – 1'}</span>
          {stats && <span className="end-line num">{t.endStats(stats.accuracy.toFixed(1), stats.mistakes)}</span>}
          <div className="end-actions">
            {onSummary && (
              <button
                type="button"
                className="ed-btn ed-btn--primary"
                onClick={() => {
                  setOpen(false)
                  onSummary()
                }}
              >
                {stats?.mistakes ? t.endMistakes : t.endSummary}
              </button>
            )}
            <button type="button" className="ed-btn ed-btn--secondary" onClick={() => setOpen(false)}>
              {t.mateClose}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
