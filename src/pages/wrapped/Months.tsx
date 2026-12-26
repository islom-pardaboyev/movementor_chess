import type { WrappedDict } from '../../i18n/wrapped/index.ts'
import { PIECE } from './cards/pieces.ts'

const TOUR = [
  [0, 0],
  [1, 2],
  [2, 0],
  [0, 1],
  [1, 3],
  [2, 1],
  [0, 2],
  [1, 0],
  [2, 2],
  [0, 3],
  [1, 1],
  [2, 3],
] as const

interface Props {
  t: WrappedDict
  visited: number
  lost?: boolean
}

export function Months({ t, visited, lost }: Props) {
  const at = Math.max(0, Math.min(TOUR.length - 1, visited))
  const [x, y] = TOUR[at]!
  return (
    <div className="ws-wa ws-m34 ws-rise" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => {
        const file = i % 3
        const rank = Math.floor(i / 3)
        const step = TOUR.findIndex(([f, r]) => f === file && r === rank)
        const tone = step <= visited ? 'ws-v' : (file + rank) % 2 ? '' : 'ws-l'
        const gone = lost && step === visited + 1 ? ' ws-gone' : lost && step === visited + 2 ? ' ws-gone2' : ''
        return (
          <i key={i} className={`${tone}${gone}`}>
            {t.monthsShort[step]}
          </i>
        )
      })}
      <span
        key={at}
        className={`ws-pcx ${at % 2 ? 'ws-jmp' : 'ws-jmpb'}`}
        style={{ left: `${x * 33.334}%`, top: `${y * 25}%` }}
      >
        <img src={PIECE.bn} alt="" />
      </span>
    </div>
  )
}
