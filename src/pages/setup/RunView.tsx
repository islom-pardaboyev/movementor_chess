import { useEffect, useRef } from 'react'
import type { Move } from 'chess.js'
import { summarize } from '../../analysis/classify.ts'
import type { MoveRow, PositionEval } from '../../analysis/types.ts'
import { winsOf } from '../../analysis/winpct.ts'
import { Icon } from '../../components/Icons.tsx'
import { KnightTour } from '../../components/Loader.tsx'
import { MoveIcon } from '../../components/MoveIcon.tsx'
import { Ribbon } from '../../components/Ribbon.tsx'
import { useT } from '../../i18n/index.tsx'
import { MODELS } from '../../lib/settings.ts'
import type { Prefs } from '../../lib/types.ts'
import { formatEta } from './format.ts'

interface Props {
  done: boolean
  chosen: Prefs
  eta: number
  moves: Move[]
  rows: MoveRow[]
  evals: (PositionEval | undefined)[]
  count: number
  ready: boolean
  side: 'w' | 'b' | null
  names: (string | undefined)[]
  onCancel: () => void
  onView: () => void
}

export function RunView(p: Props) {
  const { t: T } = useT()
  const t = T.ui.setup
  const { chosen, moves, rows } = p
  const total = moves.length
  const at = rows.length
  const list = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const box = list.current
    const tile = box?.children[at] as HTMLElement | undefined
    if (box && tile) box.scrollTop = tile.offsetTop - (box.clientHeight - tile.offsetHeight) / 2
  }, [at])
  const done = p.count / (total + 1)

  const s = summarize(rows)
  const sides: ('w' | 'b')[] = p.side ? [p.side] : ['w', 'b']
  const acc = sides
    .map((c) => {
      const a = s.accuracy[c]
      if (a === null) return ''
      return p.side ? a.toFixed(1) : `${p.names[c === 'w' ? 0 : 1]} ${a.toFixed(1)}`
    })
    .filter(Boolean)
    .join(' · ')
  const sum = (q: 'blunder' | 'mistake') => sides.reduce((n, c) => n + s.counts[c][q], 0)

  const brilliant = rows.find((r) => r.quality === 'brilliant' && (!p.side || r.color === p.side))

  return (
    <div className="su-run">
      <div className="card su-status">
        {!p.done && (
          <div className="su-loader">
            <KnightTour />
          </div>
        )}
        <div role="status">
          <h1>{p.done ? t.ready : t.runTitle}</h1>
          <p className="su-count num">
            {p.done
              ? t.summary(acc, sum('blunder'), sum('mistake'))
              : !p.ready
                ? t.loadingSize(chosen.model === 'full' ? 'Full' : 'Lite', MODELS[chosen.model].mb)
                : `${t.seen(at, total)}${p.count > 0 ? ` · ${t.left(formatEta(p.eta * (1 - done)))}` : ''}`}
          </p>
        </div>
        <div className="su-actions">
          {p.done && (
            <button type="button" className="ed-btn ed-btn--primary" onClick={p.onView} autoFocus>
              {t.view}
            </button>
          )}
          <button type="button" className="ed-btn ed-btn--secondary" onClick={p.onCancel}>
            {p.done ? t.change : t.cancel}
          </button>
        </div>
        <div
          className="su-bar"
          role="progressbar"
          aria-label={t.progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round((p.done ? 1 : done) * 100)}
        >
          <span style={{ width: `${(p.done ? 1 : done) * 100}%` }} />
        </div>
      </div>

      <div className="su-wave">
        <div style={{ clipPath: `inset(0 ${(1 - (p.done ? 1 : total ? at / total : 0)) * 100}% 0 0 round 14px)` }}>
          <Ribbon wins={winsOf(p.evals, total)} total={total} height={96} label={T.ui.review.graph} />
        </div>
      </div>

      <ol ref={list} className="su-tiles" aria-label={T.ui.setup.progress}>
        {moves.map((m, i) => {
          const q = rows[i]?.quality
          return (
            <li key={i} className={q ? 'on' : i === at && !p.done ? 'now' : undefined}>
              {q && <MoveIcon q={q} size={24} />}
              <span className="num">{m.san}</span>
            </li>
          )
        })}
      </ol>

      {!p.done && (
        <p className="su-stay">
          <Icon name="info" size={20} width={2} />
          {t.stay}
        </p>
      )}
      {p.done && brilliant && (
        <div className="card su-best">
          <MoveIcon q="brilliant" size={40} />
          <b>
            {Math.ceil(brilliant.ply / 2)}
            {brilliant.color === 'w' ? '. ' : '… '}
            {brilliant.san} · {T.review.qualities.brilliant}
          </b>
        </div>
      )}
    </div>
  )
}
