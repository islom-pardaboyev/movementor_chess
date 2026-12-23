import type { CSSProperties } from 'react'
import type { Quality } from '../../analysis/types.ts'
import { MARKS } from './marks.ts'

export function Badge({
  quality,
  mark,
  className,
  style,
}: {
  quality: Quality | null
  mark?: string
  className?: string
  style?: CSSProperties
}) {
  return (
    <b
      className={className ? `bd ${className}` : 'bd'}
      aria-hidden="true"
      style={{
        background: quality ? `var(--q-${quality})` : 'var(--action)',
        color: quality === 'blunder' ? 'var(--piece-white)' : 'var(--on-action)',
        ...style,
      }}
    >
      {quality ? MARKS[quality] : (mark ?? '♞')}
    </b>
  )
}
