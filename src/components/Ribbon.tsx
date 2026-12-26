import type { MoveRow } from '../analysis/types.ts'
import { useT } from '../i18n/index.tsx'
import { MoveIcon } from './MoveIcon.tsx'
import './Ribbon.css'

const MARKS = ['mistake', 'miss', 'blunder', 'brilliant', 'tricky']

interface Props {
  wins: number[]
  total?: number
  label: string
  rows?: Pick<MoveRow, 'ply' | 'san' | 'quality'>[]
  ply?: number
  onSelect?: (ply: number) => void
  height?: number
  thin?: boolean
}

const y = (win: number) => 6 + (100 - win) * 0.88

function curve(points: [number, number][]) {
  const f = (v: number) => v.toFixed(1)
  return points
    .map(([px, py], i) => {
      if (!i) return `M${f(px)},${f(py)}`
      const [qx, qy] = points[i - 1]!
      const mid = f((px + qx) / 2)
      return `C${mid},${f(qy)} ${mid},${f(py)} ${f(px)},${f(py)}`
    })
    .join('')
}

export function Ribbon({ wins, total = wins.length, label, rows = [], ply, onSelect, height = 128, thin }: Props) {
  const { t: T } = useT()
  if (total < 2) return null
  const n = total - 1
  const x = (i: number) => (i / n) * 1000
  const line = wins.length > 1 ? curve(wins.map((w, i) => [x(i), y(w)])) : ''
  const at = ply === undefined ? null : Math.max(0, Math.min(n, ply))
  const marks = thin ? [] : rows.filter((r) => MARKS.includes(r.quality) && r.ply < wins.length)
  const onMark = marks.some((r) => r.ply === at)
  return (
    <div
      className={`rb${thin ? ' sm' : ''}`}
      style={{ height }}
      {...(onSelect ? {} : { role: 'img', 'aria-label': label })}
    >
      <svg className="rb-wipe" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
        {line && (
          <>
            <path className="rb-area" d={`${line}L${x(wins.length - 1)},100L0,100Z`} />
            <path className="rb-line" d={line} vectorEffect="non-scaling-stroke" />
          </>
        )}
        <line className="rb-mid" x1="0" x2="1000" y1="50" y2="50" vectorEffect="non-scaling-stroke" />
      </svg>
      {at !== null && <span className="rb-cur" style={{ left: `${(at / n) * 100}%` }} />}
      {marks.map((r) => (
        <span
          key={r.ply}
          className={`rb-mk${r.ply === at ? ' on' : ''}`}
          style={{ left: `${(r.ply / n) * 100}%`, top: `${Math.max(12, Math.min(88, y(wins[r.ply]!)))}%` }}
          title={`${r.san} ${T.review.qualities[r.quality]}`}
        >
          <MoveIcon q={r.quality} size={22} />
        </span>
      ))}
      {at !== null && at < wins.length && !onMark && (
        <span className="rb-knob" style={{ left: `${(at / n) * 100}%`, top: `${y(wins[at]!)}%` }} />
      )}
      {onSelect && (
        <input
          type="range"
          min={0}
          max={n}
          value={at ?? 0}
          aria-label={label}
          onChange={(e) => onSelect(Number(e.target.value))}
        />
      )}
    </div>
  )
}
