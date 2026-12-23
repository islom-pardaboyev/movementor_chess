import { useEffect, useRef, type CSSProperties } from 'react'
import { useT } from '../i18n/index.tsx'
import { BOARDS, type Theme } from '../pieces/catalog.ts'
import { Piece } from '../pieces/Piece.tsx'
import './WinModal.css'

export interface WinStats {
  accuracy: number
  mistakes: number
  best: number
}

interface Props {
  color: 'w' | 'b'
  reason: string
  opponent: string
  stats?: WinStats | null
  theme: Theme
  onSummary?: () => void
  onClose: () => void
}

export function WinModal({ color, reason, opponent, stats, theme, onSummary, onClose }: Props) {
  const { t: T } = useT()
  const t = T.ui.review
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    d?.showModal()
    return () => d?.close()
  }, [])
  const board = BOARDS[theme.board]!
  return (
    <dialog
      ref={ref}
      className="win-modal"
      aria-labelledby="win-title"
      onClose={() => {
        if (!ref.current?.open) onClose()
      }}
    >
      <div className="win-rain" aria-hidden="true">
        {Array.from({ length: 28 }, (_, i) => (
          <i key={i} style={{ '--i': i, '--x': `${(i * 37) % 100}%`, '--d': `${(i % 7) * 0.13}s` } as CSSProperties} />
        ))}
      </div>
      <div className="win-scene" style={{ '--win-light': board.light, '--win-dark': board.dark } as CSSProperties}>
        <span className="win-king" aria-hidden="true">
          <Piece type="k" color={color} set={theme.set} finish={theme.finish} />
        </span>
      </div>
      <div className="win-body">
        <h2 id="win-title" className="win-title h">
          {t.endWon}
        </h2>
        <p className="win-line">{[opponent, reason].filter(Boolean).join(' · ')}</p>
        {stats && (
          <dl className="win-stats">
            {[
              [t.winAccuracy, `${stats.accuracy.toFixed(1)}%`],
              [t.winBest, stats.best],
              [t.winMistakes, stats.mistakes],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd className="h num">{value}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="win-actions">
          {onSummary && (
            <button
              type="button"
              className="ed-btn ed-btn--primary ed-btn--lg"
              onClick={() => {
                onClose()
                onSummary()
              }}
            >
              {t.endSummary}
            </button>
          )}
          <button type="button" className="ed-btn ed-btn--secondary" onClick={onClose}>
            {t.mateClose}
          </button>
        </div>
      </div>
    </dialog>
  )
}
