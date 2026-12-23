import { pvToSan } from '../analysis/engine.ts'
import type { PositionEval } from '../analysis/types.ts'
import { formatEval, lineWin } from '../analysis/winpct.ts'
import { useT } from '../i18n/index.tsx'

const fmtN = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}k` : String(n))

export function EnginePanel({
  fen,
  cur,
  modelLabel,
  depth,
  onRerun,
  onPlay,
}: {
  fen: string
  cur: PositionEval | undefined
  modelLabel: string
  depth: number
  onRerun?: () => void
  onPlay?: (uci: string) => void
}) {
  const { t } = useT()
  const e = t.review.eng
  const lines = cur?.lines.filter((l) => l.pv.length) ?? []
  const top = cur?.lines[0]
  const win = lineWin(top)
  const bestSan = lines[0] ? pvToSan(fen, lines[0].pv, 1).replace(/^\d+\.+\s*/, '') : ''
  return (
    <div className="card rv-eng fade">
      <div className="rv-eng-head">
        <h2>Engine</h2>
        <span className="muted">
          Stockfish 19 {modelLabel} · {t.ui.setup.depthN(top?.depth ?? depth)}
        </span>
      </div>
      <dl className="rv-kv">
        <div>
          <dt>{e.whiteWin}</dt>
          <dd className="h num">{win.toFixed(0)}%</dd>
        </div>
        <div>
          <dt>{e.nodes}</dt>
          <dd className="h num">{top?.nodes !== undefined ? fmtN(top.nodes) : '—'}</dd>
        </div>
        <div>
          <dt>{e.speed}</dt>
          <dd className="h num">{top?.nps !== undefined ? `${fmtN(top.nps)}/s` : '—'}</dd>
        </div>
      </dl>
      <div
        className="rv-prob h"
        role="img"
        aria-label={`${e.white} ${win.toFixed(0)}%, ${e.black} ${(100 - win).toFixed(0)}%`}
      >
        <span className="w" style={{ width: `${win}%` }}>
          {e.white}
        </span>
        <span className="b">{e.black}</span>
      </div>
      {top?.wdl && (
        <p className="rv-wdl num muted">
          {e.wdl}: {top.wdl.map((x) => Math.round(x / 10)).join(' · ')}%
        </p>
      )}
      {bestSan && (
        <p className="rv-best">
          {e.best}: <b>{bestSan}</b>
        </p>
      )}
      {lines.length ? (
        <ol className="rv-lines">
          {lines.map((l, i) => (
            <li key={i}>
              <button type="button" onClick={() => onPlay?.(l.pv[0]!)} disabled={!onPlay}>
                <b className="num">{formatEval(l)}</b>
                <span>{pvToSan(fen, l.pv, 8)}</span>
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <p className="muted">{e.none}</p>
      )}
      {onRerun && (
        <button type="button" className="ed-btn ed-btn--secondary ed-btn--sm" onClick={onRerun}>
          {t.ui.review.rerun}
        </button>
      )}
    </div>
  )
}
