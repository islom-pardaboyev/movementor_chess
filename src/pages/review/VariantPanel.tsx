import type { Move } from 'chess.js'
import { useT } from '../../i18n/index.tsx'
import { moveLabel, sanList } from './san.ts'
import type { Branch } from './types.ts'

interface Props {
  branch: Branch
  moves: Move[]
  fen: string
  nextPv: string[]
  thinking: boolean
  onSelect: (at: number) => void
  onExit: () => void
  onPlay: (ucis: string[]) => void
}

export function VariantPanel({ branch, moves, fen, nextPv, thinking, onSelect, onExit, onPlay }: Props) {
  const { t: T } = useT()
  const u = T.ui.review
  const line = [...moves.slice(0, branch.from), ...branch.moves]
  const nextSans = sanList(fen, nextPv)
  return (
    <div className="card rv-var fade">
      <div className="rv-var-head">
        <b className="h">{u.variant}</b>
        <button type="button" className="ed-btn ed-btn--secondary ed-btn--sm" onClick={() => onExit()}>
          {u.backToGame}
        </button>
      </div>
      <div className="rv-var-moves">
        {branch.moves.map((_, i) => (
          <button
            key={i}
            type="button"
            className="rv-mv num"
            aria-current={branch.at === i + 1}
            onClick={() => onSelect(i + 1)}
          >
            {moveLabel(line, branch.from + i + 1)}
          </button>
        ))}
      </div>
      <p className="rv-var-next muted">{thinking ? u.thinking : nextSans.length ? u.continuation : ''}</p>
      <div className="rv-var-moves next">
        {nextSans.map((san, i) => (
          <button key={i} type="button" className="rv-mv num" onClick={() => onPlay(nextPv.slice(0, i + 1))}>
            {san}
          </button>
        ))}
      </div>
    </div>
  )
}
