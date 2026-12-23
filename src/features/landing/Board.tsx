import type { ReactNode } from 'react'
import { lastColor, place, squareColor, SQUARES, xy } from './board.ts'
import { Badge } from './Badge.tsx'
import type { BoardBadge, PlacedPiece } from './types.ts'

const at = (sq: string) => `translate(${xy(sq)[0] * 100}%, ${xy(sq)[1] * 100}%)`

export function Pieces({ pieces }: { pieces: PlacedPiece[] }) {
  return pieces.map((p, i) => (
    <span key={i} className="lp-pc" style={{ transform: at(p.square), opacity: p.captured ? 0 : 1 }}>
      <span
        className={`pc pc-${p.code}`}
        style={{ animationDelay: `${620 + (i >> 2) * 35 + (p.code[0] === 'b' ? 0 : 160)}ms` }}
      />
    </span>
  ))
}

export function SquareBadge({ badge, tick }: { badge: BoardBadge; tick: number }) {
  return (
    <span className="lp-badge" style={place(badge.square)}>
      <Badge quality={badge.quality} className={`b${tick % 2}`} />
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
  children,
}: {
  label: string
  pieces: PlacedPiece[]
  last: string[]
  badge: BoardBadge | null
  tick: number
  assemble?: boolean
  children?: ReactNode
}) {
  return (
    <div className={assemble ? 'lp-board asm' : 'lp-board'} role="img" aria-label={label}>
      {SQUARES.map((q) => (
        <span
          key={q}
          className="lp-sq"
          style={{
            ...place(q),
            background: squareColor(q),
            animationDelay: `${(xy(q)[0] + xy(q)[1]) * 32}ms`,
          }}
        />
      ))}
      {last.map((q) => (
        <span key={q} className="lp-hl" style={{ ...place(q), background: lastColor(q) }} />
      ))}
      <Pieces pieces={pieces} />
      {badge && <SquareBadge badge={badge} tick={tick} />}
      {children}
    </div>
  )
}
