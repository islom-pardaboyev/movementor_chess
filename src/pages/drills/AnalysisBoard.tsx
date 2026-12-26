import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { formatEval, lineWin } from '../../analysis/winpct.ts'
import { Board } from '../../components/Board.tsx'
import { Icon } from '../../components/Icons.tsx'
import { MoveIcon } from '../../components/MoveIcon.tsx'
import { fenAt, goTo, newLine, outcomeOf, playMove, startFen } from '../../features/analysis-board/line.ts'
import { sideOf } from '../../features/drills/editor.ts'
import { EngineField } from '../../features/engine-choice/EngineField.tsx'
import { useEngineChoice } from '../../features/engine-choice/useEngineChoice.ts'
import { useMoveGrades } from '../../features/engine-choice/useMoveGrades.ts'
import { useT } from '../../i18n/index.tsx'
import { playSound, soundFor } from '../../lib/sound.ts'
import { useBoardOptions, useTheme } from '../../lib/theme.ts'
import { EvalBar } from '../review/EvalBar.tsx'
import { NavButtons } from '../review/NavButtons.tsx'
import { moveLabel } from '../review/san.ts'
import { useReviewKeys } from '../review/useReviewKeys.ts'
import { Back, LabTabs, Shell } from './parts.tsx'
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
  const choice = useEngineChoice()

  const fen = fenAt(line)
  const move = line.at ? line.moves[line.at - 1]! : null
  const over = outcomeOf(fen)
  const engine = choice.model !== null
  const live = useMoveGrades(line.start, line.moves, choice.model)
  const { rows } = live
  const quality = line.at ? rows[line.at - 1]?.quality : undefined
  const best = engine && !over ? live.evals[fen]?.lines[0] : undefined
  const winner = over === 'mate' ? (sideOf(fen) === 'w' ? 'b' : 'w') : null
  const whitePct = winner ? (winner === 'w' ? 100 : 0) : best ? lineWin(best) : 50
  const score = over ? (winner ? (winner === 'w' ? '1-0' : '0-1') : '½-½') : best ? formatEval(best) : '…'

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
    <Shell board>
      <div className="dr-labtop">
        <Back to="/train" label={T.ui.drills.hubTitle} />
        <LabTabs active="board" />
      </div>
      <div className="dr-play">
        <div className="dr-boardcol">
          <div className="rv-board-row">
            {engine && <EvalBar whitePct={whitePct} flipped={flipped} text={score} />}
            <div className="rv-board-box">
              <Board
                fen={fen}
                last={move ? [move.from, move.to] : null}
                flipped={flipped}
                theme={theme}
                coords={opts.coords}
                showLast={opts.last}
                quality={opts.badges ? (quality ?? null) : null}
                tint={opts.badges ? quality : null}
                onMove={play}
                label={t.title}
              />
            </div>
          </div>
        </div>

        <div className="dr-side">
          <div role="status">
            <h1 className="h dr-title">{over ? t.over[over] : t.turn[sideOf(fen)]}</h1>
            <p className="dr-goal">{t.lead}</p>
          </div>
          <div className="card ab-card">
            <div>
              <b className="h">{t.engine}</b>
              <small className="muted">{t.engineAbout}</small>
            </div>
            <EngineField {...choice} />
            {engine && live.failed && (
              <div className="dr-result bad" role="alert">
                {T.ui.drills.engineError}
              </div>
            )}
            {engine && move && (
              <p className="ab-grade" role="status">
                {quality ? (
                  <>
                    <MoveIcon q={quality} size={32} />
                    <b>{move.san}</b>
                    <span>{T.review.qualities[quality]}</span>
                  </>
                ) : (
                  <span className="muted">{T.ui.drills.judging}</span>
                )}
              </p>
            )}
          </div>
          <div className="card ab-card">
            <b className="h">{T.ui.drills.moves}</b>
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
                  {rows[i] && <MoveIcon q={rows[i].quality} size={18} label={T.review.qualities[rows[i].quality]} />}
                </button>
              ))}
            </div>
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
          <div className="rv-nav">
            <button type="button" aria-label={t.flip} title={t.flip} onClick={() => setFlipped((f) => !f)}>
              <Icon name="flip" size={20} width={2.4} />
            </button>
            <button type="button" aria-label={t.reset} title={t.reset} onClick={() => setLine(newLine(start))}>
              <Icon name="refresh" size={20} width={2.4} />
            </button>
            <Link aria-label={t.edit} title={t.edit} to={`/train/custom?fen=${encodeURIComponent(fen)}`}>
              <Icon name="edit" size={20} width={2.4} />
            </Link>
          </div>
        </div>
      </div>
    </Shell>
  )
}
