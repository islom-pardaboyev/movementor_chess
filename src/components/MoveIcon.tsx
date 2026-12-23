import type { Quality } from '../analysis/types.ts'

const ICONS: Record<Quality, { fg: string; text?: string; path?: string }> = {
  brilliant: { fg: '#08241d', text: '!!' },
  great: { fg: '#0c1a2c', text: '!' },
  tricky: { fg: '#2c0f24', text: '!?' },
  book: {
    fg: '#23170c',
    path: 'M3.5 5.8c1.9-.6 4.2-.4 5.9.8v8.2c-1.7-1-4-1.2-5.9-.6V5.8Zm13 0v8.4c-1.9-.6-4.2-.4-5.9.6V6.6c1.7-1.2 4-1.4 5.9-.8Z',
  },
  best: { fg: '#0d2109', path: 'M10 3.4l1.9 4 4.4.6-3.2 3.1.8 4.4-3.9-2.1-3.9 2.1.8-4.4L3.7 8l4.4-.6Z' },
  excellent: {
    fg: '#182307',
    path: 'M4 9h2.2v7H4V9Zm3.2 7V9l3-5.2c1.1 0 1.9.9 1.7 2L12.3 8H16c.9 0 1.5.8 1.3 1.7l-1.2 5.5c-.1.6-.7 1.1-1.3 1.1H7.2Z',
  },
  good: { fg: '#17200f', path: 'M4.6 9.3 3.2 10.8l4.6 4.4 9-9L15.3 4.7l-7.5 7.5Z' },
  inaccuracy: { fg: '#2a2003', text: '?!' },
  mistake: { fg: '#2c1703', text: '?' },
  miss: {
    fg: '#2e0b05',
    path: 'M5.5 6.5l1-1L10 9l3.500-3.500 1 1L11 10l3.500 3.500-1 1L10 11l-3.500 3.500-1-1L9 10 5.500 6.500Z',
  },
  blunder: { fg: '#ffffff', text: '??' },
}

export function MoveIcon({
  q,
  size = 22,
  label,
  className = '',
}: {
  q: Quality
  size?: number
  label?: string
  className?: string
}) {
  const i = ICONS[q]
  return (
    <span
      className={`qi ${className}`}
      style={{
        width: size,
        height: size,
        fontSize: Math.max(10, Math.round(size * 0.48)),
        background: `var(--q-${q})`,
        color: i.fg,
      }}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {i.path ? (
        <svg viewBox="0 0 20 20">
          <path d={i.path} />
        </svg>
      ) : (
        i.text
      )}
    </span>
  )
}
