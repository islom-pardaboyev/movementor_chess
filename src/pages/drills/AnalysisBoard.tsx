import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { formatEval, lineWin } from '../../analysis/winpct.ts'
import { useLiveEval } from '../../analysis/useLiveEval.ts'
import { Board } from '../../components/Board.tsx'
import { Switch } from '../../components/Switch.tsx'
import { fenAt, goTo, newLine, outcomeOf, playMove, startFen } from '../../features/analysis-board/line.ts'
import { sideOf } from '../../features/drills/editor.ts'
import { useT } from '../../i18n/index.tsx'
import { loadPrefs } from '../../lib/settings.ts'
import { playSound, soundFor } from '../../lib/sound.ts'
import { useBoardOptions, useTheme } from '../../lib/theme.ts'
import { EvalBar } from '../review/EvalBar.tsx'
import { NavButtons } from '../review/NavButtons.tsx'
import { moveLabel, sanList } from '../review/san.ts'
import { useReviewKeys } from '../review/useReviewKeys.ts'
import { Back, Shell } from './parts.tsx'
import '../review/review-board.css'
import '../review/review-panels.css'

export function AnalysisBoard() {
  const [params] = useSearchParams()
  const start = startFen(params.get('fen'))
  return <Sandbox key={start} start={start} />
}

function Sandbox({ start }: { start: string }) {
  const { t: T } = useT()
  const t = T.ui.drills.board
  const theme = useTheme()
  const opts = useBoardOptions()
  const [line, setLine] = useState(() => newLine(start))
  const [flipped, setFlipped] = useState(() => sideOf(start) === 'b')
  const [engine, setEngine] = useState(false)
  const [prefs] = useState(loadPrefs)

  const fen = fenAt(line)
  const move = line.at ? line.moves[line.at - 1]! : null
  const over = outcomeOf(fen)
  const live = useLiveEval(engine && !over ? [fen] : [], prefs)
  const best = engine && !over ? live.evals[fen]?.lines[0] : undefined
  const pv = best?.pv[0]

  const go = (n: number) => setLine((l) => goTo(l, n))
  const step = (d: 1 | -1) => setLine((l) => goTo(l, l.at + d))
  useReviewKeys(line.moves.length, null, step, go)

  const play = (from: string, to: string, promotion?: string) => {
    const next = playMove(line, from, to, promotion)
    if (next === line) return
    setLine(next)
    if (opts.sound) playSound(soundFor(next.moves[next.at - 1]))
  }

  return (
    <Shell>
      <Back to="/train" label={T.ui.drills.hubTitle} />
      <div>
        <h1 className="h">{t.title}</h1>
        <p className="muted">{t.lead}</p>
      </div>
      <div className="dr-play">
        <div className="dr-boardcol">
          <div className="rv-board-row">
            {engine && (
              <EvalBar whitePct={best ? lineWin(best) : 50} flipped={flipped} text={best ? formatEval(best) : '…'} />
            )}
            <div className="rv-board-box">
              <Board
                fen={fen}
                last={move ? [move.from, move.to] : null}
                flipped={flipped}
                theme={theme}
                coords={opts.coords}
                showLast={opts.last}
                arrow={pv ? [pv.slice(0, 2), pv.slice(2, 4)] : null}
                onMove={play}
                label={t.title}
              />
            </div>
          </div>
        </div>

        <div className="dr-side">
          <div className="dr-result" role="status">
            <b className="h">{over ? t.over[over] : t.turn[sideOf(fen)]}</b>
          </div>
          <NavButtons
            atStart={line.at === 0}
            atEnd={line.at === line.moves.length}
            atLast={line.at === line.moves.length}
            onFirst={() => go(0)}
            onPrev={() => step(-1)}
            onNext={() => step(1)}
            onLast={() => go(line.moves.length)}
          />
          <div className="ab-engine">
            <span>
              <b>{t.engine}</b>
              <small className="muted">{t.engineAbout}</small>
            </span>
            <Switch on={engine} label={t.engine} onChange={setEngine} />
          </div>
          {engine && live.failed && (
            <div className="dr-result bad" role="alert">
              {T.ui.drills.engineError}
            </div>
          )}
          {best && (
            <p className="ab-pv num">
              <b>{formatEval(best)}</b> {sanList(fen, best.pv.slice(0, 8)).join(' ')}
            </p>
          )}
          <div className="ab-moves">
            {line.moves.length === 0 && <span className="muted">{t.noMoves}</span>}
            {line.moves.map((m, i) => (
              <button
                key={i + m.lan}
                type="button"
                className={line.at === i + 1 ? 'on' : ''}
                aria-current={line.at === i + 1 || undefined}
                onClick={() => go(i + 1)}
              >
                {moveLabel(line.moves, i + 1)}
              </button>
            ))}
          </div>
          <div className="dr-row">
            <button type="button" className="ed-btn ed-btn--secondary" onClick={() => setFlipped((f) => !f)}>
              {t.flip}
            </button>
            <button type="button" className="ed-btn ed-btn--secondary" onClick={() => setLine(newLine(start))}>
              {t.reset}
            </button>
            <Link className="ed-btn ed-btn--secondary" to={`/train/custom?fen=${encodeURIComponent(fen)}`}>
              {t.edit}
            </Link>
          </div>
        </div>
      </div>
    </Shell>
  )
}
