import type { ReactNode } from 'react'
import { at, menOf, SIZE, type Man } from '../../../features/wrapped/squares.ts'
import { PieceShape } from './Art.tsx'

const isLight = (f: number, r: number) => (f + r) % 2 === 0

export function Square({ f, r, lit, className }: { f: number; r: number; lit?: boolean; className?: string }) {
  const light = isLight(f, r)
  const fill = lit ? (light ? 'gold' : 'gold-deep') : light ? 'paper' : 'board'
  return <rect x={f * SIZE} y={r * SIZE} width={SIZE} height={SIZE} fill={`var(--wr-${fill})`} className={className} />
}

export function Man100({ man, children }: { man: Man; children?: ReactNode }) {
  return (
    <g transform={`translate(${man.f * SIZE + 5} ${man.r * SIZE + 4}) scale(.9)`}>
      {children ?? <PieceShape type={man.type} tint={man.color} />}
    </g>
  )
}

const CROP = 4
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

export function OpeningBoard({ fen, move, side }: { fen: string; move: [string, string]; side: 'w' | 'b' }) {
  const lit = move.map((s) => at(s, false))
  const to = lit[1]!
  const ox = clamp(2, to.f - CROP + 1, to.f)
  const oy = clamp(side === 'w' ? 2 : 1, to.r - CROP + 1, to.r)
  const squares = Array.from({ length: CROP * CROP }, (_, i) => ({ f: ox + (i % CROP), r: oy + Math.floor(i / CROP) }))
  const inside = (p: { f: number; r: number }) => p.f >= ox && p.f < ox + CROP && p.r >= oy && p.r < oy + CROP
  return (
    <svg
      className="wr-half__b"
      viewBox={`${ox * SIZE} ${oy * SIZE} ${CROP * SIZE} ${CROP * SIZE}`}
      aria-hidden="true"
      focusable="false"
    >
      {squares.map((s) => (
        <Square key={`${s.f}${s.r}`} {...s} lit={lit.some((l) => l.f === s.f && l.r === s.r)} />
      ))}
      {menOf(fen, false)
        .filter(inside)
        .map((man) => (
          <Man100 key={`${man.f}${man.r}`} man={man} />
        ))}
    </svg>
  )
}
