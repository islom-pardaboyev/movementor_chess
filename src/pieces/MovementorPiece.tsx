import type { ReactElement } from 'react'
import type { PieceType } from './catalog.ts'

type Draw = () => ReactElement

const base = <path d="M10 39h25v-3.5c0-1.5-1-2.5-2.5-2.5h-20c-1.5 0-2.5 1-2.5 2.5z" />

const shapes: Record<PieceType, Draw> = {
  p: () => (
    <>
      <circle cx="22.5" cy="13" r="5.5" />
      <path d="M17 33c0-7 2-10 5.500-12.500C26 23 28 26 28 33z" />
      {base}
    </>
  ),
  r: () => (
    <>
      <path d="M12 12h4v3h3.5v-3h6v3H29v-3h4v8l-3 3v8H15v-8l-3-3z" />
      <path d="M13 33h19v2H13z" />
      {base}
    </>
  ),
  n: () => (
    <>
      <path d="M13 33c0-9 3-13 8-17l-2-5 5 2c7 2 11 8 11 20z" />
      <path d="M20 22c-2 2-4 2-6 4" fill="none" />
      <circle cx="24.500" cy="17" r="1.100" className="eye" />
      {base}
    </>
  ),
  b: () => (
    <>
      <circle cx="22.500" cy="9" r="2.500" />
      <path d="M22.500 12c-6 4-8 9-5 14 1 2 0 4-2 7h15c-2-3-3-5-2-7 3-5 1-10-6-14z" />
      <path d="M20 19h5M22.500 16.500v5" fill="none" className="slit" />
      {base}
    </>
  ),
  q: () => (
    <>
      <circle cx="8" cy="14" r="2.200" />
      <circle cx="15" cy="9" r="2.200" />
      <circle cx="22.500" cy="7.500" r="2.200" />
      <circle cx="30" cy="9" r="2.200" />
      <circle cx="37" cy="14" r="2.200" />
      <path d="M9 16l4 12 2-14 4 13 3.500-14 3.500 14 4-13 2 14 4-12-3 19H12z" />
      {base}
    </>
  ),
  k: () => (
    <>
      <path d="M22.500 5v8M18.500 8.500h8" fill="none" />
      <path d="M22.500 16c-3-5-12-4-11 3 .5 4 4 6 6 8-2 2-4 4-4 7h18c0-3-2-5-4-7 2-2 5.500-4 6-8 1-7-8-8-11-3z" />
      {base}
    </>
  ),
}

export function MovementorPiece({ type, color }: { type: PieceType; color: 'w' | 'b' }) {
  const set = shapes
  const w = color === 'w'
  return (
    <svg viewBox="0 0 45 45" className="piece" aria-hidden="true" focusable="false">
      <g
        fill={w ? '#fff' : '#1c1b19'}
        stroke={w ? '#1c1b19' : '#e8e8e8'}
        strokeWidth="1.500"
        strokeLinejoin="round"
        strokeLinecap="round"
        style={{ filter: w ? 'drop-shadow(0 1px 1px rgba(0,0,0,.35))' : undefined }}
      >
        {set[type]()}
      </g>
    </svg>
  )
}
