import type { Move } from 'chess.js'
import { QUALITIES } from '../../analysis/classify.ts'
import { PHASES, type Phase } from '../../analysis/phases.ts'
import type { Color, MoveRow, Summary } from '../../analysis/types.ts'
import { Icon } from '../../components/Icons.tsx'
import { MoveIcon } from '../../components/MoveIcon.tsx'
import { useT } from '../../i18n/index.tsx'
import { moveLabel } from './san.ts'

interface Props {
  wName: string
  bName: string
  summary: Summary
  phases: Record<Color, Record<Phase, number | null>>
  rows: MoveRow[]
  moves: Move[]
  ply: number
  go: (ply: number) => void
  info: string
  sample: boolean
}

export function SummaryTab({ wName, bName, summary, phases, rows, moves, ply, go, info, sample }: Props) {
  const { t: T } = useT()
  const t = T.review
  const u = T.ui.review
  const keys = rows
    .filter((r) => r.quality === 'blunder' || r.quality === 'miss' || r.quality === 'mistake')
    .sort((a, b) => b.loss - a.loss)
    .slice(0, 8)
    .sort((a, b) => a.ply - b.ply)
  return (
    <div className="card rv-sum scroll fade">
      <h2>{t.accuracy}</h2>
      {(['w', 'b'] as const).map((c) => {
        const acc = summary.accuracy[c]
        const best = (acc ?? 0) >= (summary.accuracy[c === 'w' ? 'b' : 'w'] ?? 0)
        return (
          <div key={c} className={`rv-accline${best ? ' best' : ''}`}>
            <div>
              <b>{c === 'w' ? wName : bName}</b>
              <strong className="num">{acc === null ? '—' : `${acc.toFixed(1)}%`}</strong>
            </div>
            <div className="rv-accbar" aria-hidden="true">
              <i style={{ width: `${acc ?? 0}%` }} />
            </div>
          </div>
        )
      })}
      <dl className="rv-phases">
        {PHASES.map((p) => (
          <div key={p}>
            <dt>{u.phases[p]}</dt>
            {(['w', 'b'] as const).map((c) => (
              <dd key={c} className="num">
                <span className={`sidesq ${c}`} aria-hidden="true" />
                <span className="sr-only">{c === 'w' ? wName : bName}</span>
                {phases[c][p]?.toFixed(1) ?? '—'}
              </dd>
            ))}
          </div>
        ))}
      </dl>
      <table>
        <thead>
          <tr>
            <th>
              <span className="sr-only">{t.summary}</span>
            </th>
            <th title={wName}>{wName}</th>
            <th title={bName}>{bName}</th>
          </tr>
        </thead>
        <tbody>
          {QUALITIES.map((q) => (
            <tr key={q}>
              <th scope="row">
                <MoveIcon q={q} />
                {t.qualities[q]}
              </th>
              {(['w', 'b'] as const).map((c) => (
                <td key={c} className={`num${summary.counts[c][q] ? '' : ' zero'}`}>
                  {summary.counts[c][q]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="rv-keys">
        <h2>{u.keyMoments}</h2>
        {keys.length ? (
          keys.map((r) => (
            <button key={r.ply} type="button" className="rv-key" aria-current={ply === r.ply} onClick={() => go(r.ply)}>
              <MoveIcon q={r.quality} />
              <b className="num">{moveLabel(moves, r.ply)}</b>
              <small>{t.qualities[r.quality]}</small>
            </button>
          ))
        ) : (
          <p className="rv-clean">
            <Icon name="check" size={18} width={3} />
            {u.noMoments}
          </p>
        )}
      </div>
      {info && <p className="rv-info muted">{info}</p>}
      {sample && <p className="rv-info muted">{t.sample}</p>}
    </div>
  )
}
