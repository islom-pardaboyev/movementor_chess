import type { MoveRow, PositionEval } from '../analysis/types.ts'
import { lineWin } from '../analysis/winpct.ts'

const MARKS = ['mistake', 'miss', 'blunder', 'brilliant', 'tricky']

interface Props {
  evals: (PositionEval | undefined)[]
  total: number
  label: string
  rows?: MoveRow[]
  ply?: number
  onSelect?: (ply: number) => void
  height?: number
}

export function EvalGraph({ evals, total, label, rows = [], ply, onSelect, height = 96 }: Props) {
  if (total < 2) return null
  const n = total - 1
  let ready = 0
  while (ready < total && evals[ready]) ready++
  const pct = Array.from({ length: ready }, (_, i) => lineWin(evals[i]?.lines[0]))
  const x = (i: number) => (i / n) * 240
  const pts = pct.map((p, i) => `${x(i).toFixed(1)},${(100 - p).toFixed(1)}`).join(' ')
  const pick = (clientX: number, el: Element) => {
    const b = el.getBoundingClientRect()
    onSelect?.(Math.max(0, Math.min(n, Math.round(((clientX - b.left) / b.width) * n))))
  }
  return (
    <div
      className={`eg${onSelect ? ' click' : ''}`}
      style={{ height }}
      {...(onSelect
        ? {
            role: 'slider',
            tabIndex: 0,
            'aria-valuemin': 0,
            'aria-valuemax': n,
            'aria-valuenow': ply ?? 0,
            onClick: (e: React.MouseEvent) => pick(e.clientX, e.currentTarget),
          }
        : { role: 'img' })}
      aria-label={label}
    >
      <svg viewBox="0 0 240 100" preserveAspectRatio="none" aria-hidden="true">
        {ready > 1 && <polygon className="eg-white" points={`0,100 ${pts} ${x(ready - 1).toFixed(1)},100`} />}
        <line className="eg-mid" x1="0" y1="50" x2="240" y2="50" vectorEffect="non-scaling-stroke" />
        {ply !== undefined && (
          <line className="eg-curline" x1={x(ply)} x2={x(ply)} y1="0" y2="100" vectorEffect="non-scaling-stroke" />
        )}
      </svg>
      {rows
        .filter((r) => MARKS.includes(r.quality) && r.ply < ready)
        .map((r) => (
          <span
            key={r.ply}
            aria-hidden="true"
            className="eg-dot"
            style={{ left: `${(r.ply / n) * 100}%`, top: `${100 - pct[r.ply]!}%`, background: `var(--q-${r.quality})` }}
          />
        ))}
    </div>
  )
}
