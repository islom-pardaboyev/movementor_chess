import type { ReactNode } from 'react'
import { lastColor, place, squareColor, SQUARES, xy } from './board.ts'
import { MoveIcon } from '../../components/MoveIcon.tsx'
import type { BoardBadge, PlacedPiece } from './types.ts'

const at = (sq: string) => `translate(${xy(sq)[0] * 100}%, ${xy(sq)[1] * 100}%)`

export function Pieces({ pieces }: { pieces: PlacedPiece[] }) {
  return pieces.map((p, i) => (
    <span key={i} className="lp-pc" style={{ transform: at(p.square), opacity: p.captured ? 0 : 1 }}>
      <span className={`pc pc-${p.code}`} style={{ animationDelay: `${150 + ((i * 7) % 32) * 18}ms` }} />
    </span>
  ))
}

export function SquareBadge({ badge, tick }: { badge: BoardBadge; tick: number }) {
  return (
    <span className="lp-badge" style={place(badge.square)}>
      <MoveIcon key={tick} q={badge.quality} size={22} />
    </span>
  )
}

export function Coords() {
  return (
    <span className="lp-co" aria-hidden="true">
      {[...'87654321'].map((r, i) => (
        <i key={r} className="rank" style={{ top: `${i * 12.5}%` }}>
          {r}
        </i>
      ))}
      {[...'abcdefgh'].map((f, i) => (
        <i key={f} className="file" style={{ left: `${i * 12.5}%` }}>
          {f}
        </i>
      ))}
    </span>
  )
}

export function Board({
  label,
  pieces,
  last,
  badge,
  tick,
  assemble,
  coords,
  children,
}: {
  label: string
  pieces: PlacedPiece[]
  last: string[]
  badge: BoardBadge | null
  tick: number
  assemble?: boolean
  coords?: boolean
  children?: ReactNode
}) {
  return (
    <div className={assemble ? 'lp-board asm' : 'lp-board'} role="img" aria-label={label}>
      {SQUARES.map((q) => (
        <span key={q} className="lp-sq" style={{ ...place(q), background: squareColor(q) }} />
      ))}
      {last.map((q) => (
        <span key={q} className="lp-hl" style={{ ...place(q), background: lastColor(q) }} />
      ))}
      {coords && <Coords />}
      <Pieces pieces={pieces} />
      {badge && <SquareBadge badge={badge} tick={tick} />}
      {children}
    </div>
  )
}
