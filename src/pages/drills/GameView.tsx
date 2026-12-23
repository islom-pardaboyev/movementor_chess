import { Chess } from 'chess.js'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Board } from '../../components/Board.tsx'
import { Icon } from '../../components/Icons.tsx'
import type { Setup, Strength } from '../../features/drills/types.ts'
import { useDrillGame } from '../../features/drills/useDrillGame.ts'
import { useT } from '../../i18n/index.tsx'
import { playSound, soundFor } from '../../lib/sound.ts'
import { useBoardOptions, useTheme } from '../../lib/theme.ts'
import { Piece } from '../../pieces/Piece.tsx'
import { Segment } from './parts.tsx'

interface Props {
  setup: Setup
  head: ReactNode
  initialStrength?: Strength
  autoStart?: boolean
  onFinish?: (passed: boolean) => void
  after: (passed: boolean | null, restart: () => void) => ReactNode
}

export function GameView({ setup, head, initialStrength = 'medium', autoStart = false, onFinish, after }: Props) {
  const { t: T } = useT()
  const t = T.ui.drills
  const opts = useBoardOptions()
  const theme = useTheme()
  const [strength, setStrength] = useState<Strength>(initialStrength)
  const [started, setStarted] = useState(autoStart)
  const [usedHint, setUsedHint] = useState(false)
  const game = useDrillGame(setup, strength)
  const { status, user, sans, thinking } = game
  const playing = started && status === 'playing'
  const finished = status === 'passed' || status === 'failed' || status === 'over'

  const heard = useRef(sans.length)
  const lastSan = sans.at(-1)
  useEffect(() => {
    if (sans.length > heard.current && lastSan && opts.sound)
      playSound(soundFor({ san: lastSan, captured: lastSan.includes('x') }))
    heard.current = sans.length
  }, [sans.length, lastSan, opts.sound])

  const report = useRef(onFinish)
  useEffect(() => {
    report.current = onFinish
  }, [onFinish])
  useEffect(() => {
    if (status === 'passed' || status === 'failed') report.current?.(status === 'passed')
  }, [status])

  const wantHint = useRef(false)
  const { askHint } = game
  useEffect(() => {
    if (!wantHint.current || sans.length) return
    wantHint.current = false
    askHint()
  }, [sans.length, askHint])

  const hint = () => {
    setUsedHint(true)
    game.askHint()
  }
  const restart = () => {
    setUsedHint(false)
    game.restart()
  }
  const retryWithHint = () => {
    setUsedHint(true)
    wantHint.current = true
    game.restart()
  }

  const reason = () => {
    if (setup.goal === 'best') return t.reasons.wrong
    const end = new Chess(game.fen)
    if (end.isCheckmate()) return t.reasons.mated
    if (end.isStalemate()) return t.reasons.stalemate
    if (setup.goal === 'draw') return t.reasons.lost
    const spent = setup.moves !== null && Math.ceil(sans.length / 2) >= setup.moves
    return spent ? t.reasons.limit : t.reasons.draw
  }
  const overText = () => {
    const end = new Chess(game.fen)
    if (!end.isCheckmate()) return t.overText.draw
    return end.turn() === user ? t.overText.lost : t.overText.won
  }

  const first = setup.fen.split(' ')[1] === 'b' ? ['…', ...sans] : sans
  const rows = Array.from({ length: Math.ceil(first.length / 2) }, (_, i) => [first[i * 2]!, first[i * 2 + 1] ?? ''])

  return (
    <div className="dr-play">
      <div className="dr-boardcol">
        <div className={status === 'failed' ? 'dr-shake' : undefined}>
          <Board
            theme={theme}
            slide={game.fen.split(' ')[1] === user}
            fen={game.fen}
            last={game.last}
            flipped={user === 'b'}
            coords={opts.coords}
            showLast={opts.last}
            ring={game.hint}
            onMove={playing && !thinking ? game.play : undefined}
            label={T.ui.train.prompt}
          />
        </div>
      </div>

      <div className="dr-side">
        {head}
        {!setup.solution && !playing && (
          <div className="dr-field">
            <span>{t.strength}</span>
            <Segment
              label={t.strength}
              value={strength}
              onChange={setStrength}
              options={(['easy', 'medium', 'max'] as const).map((s) => [s, t.strengths[s]])}
            />
          </div>
        )}
        {game.engineError && (
          <div className="dr-result bad" role="alert">
            {t.engineError}
          </div>
        )}
        {!started && (
          <button type="button" className="ed-btn ed-btn--primary ed-btn--lg dr-start" onClick={() => setStarted(true)}>
            {t.start}
          </button>
        )}
        {started && !finished && (
          <>
            <div className={`dr-turn${thinking ? ' cpu' : ''}`} aria-live="polite">
              {thinking ? (
                <span className="dr-dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              ) : (
                <span className="dr-piece" aria-hidden="true">
                  <Piece type="k" color={user} set={theme.set} finish={theme.finish} />
                </span>
              )}
              {status === 'limit' ? t.judging : thinking ? t.thinking : t.yourTurn}
            </div>
            {game.hint && <p className="dr-hint fade">{t.hintMove}</p>}
            <div className="dr-actions">
              <button type="button" className="ed-btn ed-btn--secondary" onClick={hint} disabled={thinking}>
                <Icon name="bulb" size={16} width={2.2} />
                {t.hint}
              </button>
              <button
                type="button"
                className="ed-btn ed-btn--secondary"
                onClick={game.undo}
                disabled={thinking || !sans.length}
              >
                <Icon name="back" size={16} width={2.4} />
                {t.undo}
              </button>
              <button type="button" className="ed-btn ed-btn--secondary" onClick={restart}>
                <Icon name="refresh" size={16} width={2.4} />
                {t.restart}
              </button>
            </div>
          </>
        )}
        {status === 'passed' && (
          <div className="dr-result ok pop" role="status">
            <b className="h">{t.passed}</b>
            <p>
              {setup.goal === 'best'
                ? t.solvedLine
                : setup.goal === 'draw'
                  ? t.drawHeld
                  : t.mateIn(Math.ceil(sans.length / 2))}
              {!usedHint && ` ${t.noHint}`}
            </p>
            <div className="dr-row">{after(true, restart)}</div>
          </div>
        )}
        {status === 'failed' && (
          <div className="dr-result bad pop" role="status">
            <b className="h">{t.failed}</b>
            <p>{reason()}</p>
            <div className="dr-row">
              <button type="button" className="ed-btn ed-btn--primary" onClick={restart}>
                {t.retry}
              </button>
              <button type="button" className="ed-btn ed-btn--secondary" onClick={retryWithHint}>
                {t.retryHint}
              </button>
            </div>
          </div>
        )}
        {status === 'over' && (
          <div className="dr-result pop" role="status">
            <b className="h">{t.gameOver}</b>
            <p>{overText()}</p>
            <div className="dr-row">{after(null, restart)}</div>
          </div>
        )}
        {playing && !setup.solution && (
          <p className="dr-note muted">
            {t.strength}: {t.strengths[strength]}
          </p>
        )}

        {started && (
          <div className="card dr-moves">
            <div className="dr-moves-head">
              <b className="h">{t.moves}</b>
              {sans.length > 0 && <span className="muted num">{t.plies(sans.length)}</span>}
            </div>
            {!sans.length && <p className="muted">{t.noMoves}</p>}
            <ol>
              {rows.map(([w, b], i) => (
                <li key={i} className="num">
                  <span className="muted">{i + 1}.</span>
                  <span>{w}</span>
                  <span>{b}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  )
}
