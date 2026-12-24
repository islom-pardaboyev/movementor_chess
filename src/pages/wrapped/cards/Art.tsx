import type { PieceSymbol } from 'chess.js'
import type { Grade } from '../../../features/wrapped/deck.ts'
import { ICONS, MARK_PATHS, OUTLINES, type IconName } from '../../../features/wrapped/shapes.ts'

export type Tint = 'w' | 'b' | string

export function PieceShape({ type, tint }: { type: PieceSymbol; tint: Tint }) {
  const { body, detail, eye } = OUTLINES[type]
  const solid = tint !== 'w' && tint !== 'b'
  const fill = tint === 'w' ? 'var(--wr-white)' : tint === 'b' ? 'var(--wr-piece)' : tint
  const line = tint === 'w' ? 'var(--wr-ink)' : 'var(--wr-lilac)'
  if (solid) return <path d={body} fill={fill} />
  return (
    <>
      <path
        d={body}
        fill={fill}
        stroke={line}
        strokeWidth={tint === 'w' ? 4 : 2.5}
        strokeLinejoin="round"
        paintOrder="stroke"
      />
      {detail && <path d={detail} fill="none" stroke={line} strokeWidth="4" strokeLinecap="round" />}
      {eye && <circle cx={eye[0]} cy={eye[1]} r={eye[2]} fill={line} />}
    </>
  )
}

export function PieceIcon({ type, tint, className }: { type: PieceSymbol; tint: Tint; className: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <PieceShape type={type} tint={tint} />
    </svg>
  )
}

const SIGNS = { brilliant: '!!', great: '!', inaccuracy: '?!', blunder: '??' }

export function GradeMark({ grade, className = '', sign }: { grade: Grade; className?: string; sign?: string }) {
  const path = grade === 'good' || grade === 'best' || grade === 'book' ? MARK_PATHS[grade] : null
  const solid = grade === 'best'
  return (
    <span className={`wr-mark wr-mark--${grade} ${className}`} aria-hidden="true">
      {path ? (
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <path
            d={path}
            fill={solid ? 'currentColor' : 'none'}
            stroke={solid ? 'none' : 'currentColor'}
            strokeWidth="13"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <span>{sign ?? SIGNS[grade as keyof typeof SIGNS]}</span>
      )}
    </span>
  )
}

export function Glyph({ name }: { name: IconName }) {
  return (
    <svg className="wr-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d={ICONS[name]}
        fill={name === 'play' ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Wordmark() {
  return (
    <span className="wr-logo">
      <span className="wr-logo__m" aria-hidden="true">
        M
      </span>
      <span className="wr-logo__w">MoveMentor</span>
    </span>
  )
}

export function San({ san }: { san: string }) {
  const type = /^[KQRBN]/.test(san) ? (san[0]!.toLowerCase() as PieceSymbol) : null
  return (
    <span className="wr-san" role="text" aria-label={san}>
      {type && <PieceIcon type={type} tint="currentColor" className="wr-san__p" />}
      {type ? san.slice(1) : san}
    </span>
  )
}
