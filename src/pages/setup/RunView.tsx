import type { Move } from 'chess.js'
import { summarize } from '../../analysis/classify.ts'
import type { MoveRow, PositionEval } from '../../analysis/types.ts'
import { formatEval, lineWin } from '../../analysis/winpct.ts'
import { Board } from '../../components/Board.tsx'
import { Icon } from '../../components/Icons.tsx'
import { useT } from '../../i18n/index.tsx'
import { MODELS } from '../../lib/settings.ts'
import type { Prefs } from '../../lib/types.ts'
import { useTheme } from '../../lib/theme.ts'
import { formatEta } from './format.ts'

interface Props {
  done: boolean
  chosen: Prefs
  eta: number
  moves: Move[]
  fens: string[]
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
  const theme = useTheme()
  const { chosen, moves, rows } = p
  const total = moves.length
  const at = rows.length
  const move = at > 0 ? moves[at - 1] : undefined
  const line = p.evals[at]?.lines[0]
  const white = lineWin(line)
  const flipped = p.side === 'b'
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

  return (
    <div className="su-run">
      <div className="su-stage">
        <div className="su-eval" role="img" aria-label={`${T.review.eval}: ${formatEval(line)}`}>
          <i style={{ height: `${white}%`, [flipped ? 'top' : 'bottom']: 0 }} />
        </div>
        <div className="su-board">
          <Board
            fen={p.fens[at]!}
            last={move ? [move.from, move.to] : null}
            quality={rows[at - 1]?.quality ?? null}
            flipped={flipped}
            theme={theme}
            label={t.boardNow}
          />
        </div>
      </div>

      {p.done ? (
        <div className="su-status">
          <div role="status">
            <h1>{t.ready}</h1>
            <p className="su-count num">{t.summary(acc, sum('blunder'), sum('mistake'))}</p>
          </div>
          <div className="su-actions">
            <button type="button" className="ed-btn ed-btn--primary ed-btn--lg" onClick={p.onView} autoFocus>
              {t.view}
            </button>
            <button type="button" className="ed-btn ed-btn--secondary" onClick={p.onCancel}>
              {t.change}
            </button>
          </div>
        </div>
      ) : (
        <div className="su-status">
          <div role="status">
            <h1>{t.runTitle}</h1>
            <p className="su-count num">
              {t.seen(at, total)}
              {p.count > 0 && ` · ${t.left(formatEta(p.eta * (1 - done)))}`}
            </p>
          </div>
          <div
            className="su-progress"
            role="progressbar"
            aria-label={t.progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(done * 100)}
          >
            <i style={{ width: `${done * 100}%` }} />
          </div>
          <ul className="su-steps">
            <li className={p.ready ? 'done' : 'now'}>
              <span aria-hidden="true">{p.ready && <Icon name="check" size={18} width={3} />}</span>
              {p.ready
                ? t.engineReady
                : t.loadingSize(chosen.model === 'full' ? 'Full' : 'Lite', MODELS[chosen.model].mb)}
            </li>
            <li className={p.ready ? 'now' : ''}>
              <span aria-hidden="true" />
              {t.evaluating}
            </li>
          </ul>
          <p className="su-stay">
            <Icon name="info" size={20} width={2} />
            {t.stay}
          </p>
          <div className="su-actions">
            <button type="button" className="ed-btn ed-btn--secondary" onClick={p.onCancel}>
              {t.cancel}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
