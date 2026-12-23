import type { Move } from 'chess.js'
import { useEffect, useRef } from 'react'
import type { MoveRow } from '../../analysis/types.ts'
import { MoveIcon } from '../../components/MoveIcon.tsx'
import { useT } from '../../i18n/index.tsx'

interface Props {
  moves: Move[]
  rows: MoveRow[]
  ply: number | null
  go: (ply: number) => void
}

export function MoveList({ moves, rows, ply, go }: Props) {
  const { t: T } = useT()
  const t = T.review
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const list = ref.current
    if (!list) return
    const el = list.querySelector<HTMLElement>('[aria-current="true"]')
    if (!el) {
      list.scrollTop = 0
      return
    }
    const top = el.offsetTop
    if (top < list.scrollTop) list.scrollTop = top - 8
    else if (top + el.offsetHeight > list.scrollTop + list.clientHeight)
      list.scrollTop = top + el.offsetHeight - list.clientHeight + 8
  }, [ply])

  return (
    <div className="card rv-moves scroll fade" ref={ref}>
      <ol>
        {Array.from({ length: Math.ceil(moves.length / 2) }, (_, k) => (
          <li key={k}>
            <span className="rv-mn num">{k + 1}.</span>
            {[2 * k, 2 * k + 1].map((i) => {
              const m = moves[i]
              if (!m) return <span key={i} />
              const r = rows[i]
              return (
                <button key={i} type="button" className="rv-mv" aria-current={ply === i + 1} onClick={() => go(i + 1)}>
                  {r && <MoveIcon q={r.quality} label={t.qualities[r.quality]} />}
                  <span>{m.san}</span>
                </button>
              )
            })}
          </li>
        ))}
      </ol>
    </div>
  )
}
