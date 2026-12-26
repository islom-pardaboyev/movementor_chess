import { CheckDraw } from '../../motion/CheckDraw.tsx'
import { Chess } from 'chess.js'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Board } from '../../components/Board.tsx'
import { Icon } from '../../components/Icons.tsx'
import type { PositionEval } from '../../analysis/types.ts'
import { isAcceptable, isCorrect } from '../../features/train/puzzles.ts'
import { moveNo, winSwing } from '../../features/train/session.ts'
import type { Puzzle } from '../../features/train/types.ts'
import { useT } from '../../i18n/index.tsx'
import { playSound, soundFor } from '../../lib/sound.ts'
import { useBoardOptions, useTheme } from '../../lib/theme.ts'
import { uciSan } from '../review/san.ts'

type Status = 'idle' | 'checking' | 'wrong' | 'wrongSame' | 'correct' | 'correctAlt' | 'revealed'

interface Props {
  puzzle: Puzzle
  onSolved: (id: string) => void
  onRevealed: (id: string) => void
  onSkip: () => void
  onNext: () => void
  check: (fen: string) => Promise<PositionEval | null>
}

export function PuzzleView({ puzzle, onSolved, onRevealed, onSkip, onNext, check }: Props) {
  const { t: T } = useT()
  const t = T.ui.train
  const theme = useTheme()
  const opts = useBoardOptions()
  const [status, setStatus] = useState<Status>('idle')
  const [after, setAfter] = useState<{ fen: string; move: [string, string] } | null>(null)
  const [tries, setTries] = useState(0)
  const [hint, setHint] = useState(false)
  const [badSq, setBadSq] = useState<string | null>(null)
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])
  const open = status === 'idle' || status === 'wrong' || status === 'wrongSame'
  const moved = status === 'correct' || status === 'correctAlt' || status === 'revealed'
  const wrong = status === 'wrong' || status === 'wrongSame'

  const fail = (to: string, kind: 'wrong' | 'wrongSame') => {
    setBadSq(to)
    setTries((n) => n + 1)
    setStatus(kind)
  }
  const play = (from: string, to: string, promo?: string) => {
    const uci = from + to + (promo ?? '')
    const c = new Chess(puzzle.fen)
    const made = c.move({ from, to, promotion: promo })
    if (opts.sound) playSound(soundFor(made))
    const fen = c.fen()
    const solve = (alt: boolean) => {
      setAfter({ fen, move: [from, to] })
      setStatus(alt ? 'correctAlt' : 'correct')
      setBadSq(null)
      onSolved(puzzle.id)
    }
    if (isCorrect(puzzle, uci)) return solve(false)
    if (uci === puzzle.played) return fail(to, 'wrongSame')
    setStatus('checking')
    void check(fen).then((res) => {
      if (!alive.current) return
      if (isAcceptable(puzzle, res)) solve(true)
      else fail(to, 'wrong')
    })
  }
  const reveal = () => {
    setStatus('revealed')
    setBadSq(null)
    onRevealed(puzzle.id)
  }

  const best = puzzle.best
  const bestSan = uciSan(puzzle.fen, best)
  const playedSan = uciSan(puzzle.fen, puzzle.played)
  const [before, afterWin] = winSwing(puzzle)
  const title = status === 'revealed' ? t.titleAnswer : moved ? t.titleCorrect : t.promptMove(playedSan)
  const solvedNow = moved && status !== 'revealed'

  return (
    <div className="pr-grid">
      <div className="pr-boardcol">
        <div className="pr-board">
          <div key={wrong ? tries : 'still'} className={wrong ? 'pr-shake' : undefined}>
            <Board
              fen={after?.fen ?? puzzle.fen}
              last={after?.move ?? puzzle.last}
              flipped={puzzle.color === 'b'}
              theme={theme}
              coords={opts.coords}
              showLast={opts.last}
              arrow={status === 'revealed' ? [best.slice(0, 2), best.slice(2, 4)] : null}
              ring={hint && !moved ? best.slice(0, 2) : null}
              bad={wrong ? badSq : null}
              onMove={open ? play : undefined}
              label={t.prompt}
            />
          </div>
        </div>
      </div>
      <section className="pr-side">
        <div>
          <div className="pr-kicker">
            {t.gameWith(puzzle.opponent)}, {t.atMove(moveNo(puzzle.ply)).toLowerCase()}
          </div>
          <h1 className="h">{title}</h1>
          {!moved && (
            <p className="pr-help">
              {t.turn[puzzle.color]}. {t.boardHelp}
            </p>
          )}
        </div>

        <div className="card pr-win">
          <p>
            <span className="muted">{t.winChance}</span>
            <strong className="h num">{solvedNow ? before : afterWin}%</strong>
          </p>
          <div className={solvedNow ? 'pr-meter ok' : 'pr-meter'} aria-hidden="true">
            <i style={{ width: `${before}%` }} />
            <i style={{ width: `${solvedNow ? before : afterWin}%` }} />
          </div>
          <p className="pr-why muted">{t.swing(before, afterWin)}</p>
        </div>

        <div aria-live="polite" role="status">
          {wrong && (
            <div className="pr-note bad">
              <Icon name="warn" size={20} width={2.6} />
              <span>
                {status === 'wrongSame' ? t.wrongSame : t.wrong}
                <small>{t.tries(tries)}</small>
              </span>
            </div>
          )}
          {status === 'checking' && (
            <div className="pr-note">
              <Icon name="spin" size={20} width={2.4} className="pr-spin" />
              <span>{t.checking}</span>
            </div>
          )}
          {solvedNow && (
            <div className="pr-note ok">
              <CheckDraw size={24} />
              <span>{status === 'correctAlt' ? t.correctAlt(bestSan) : t.correct(bestSan)}</span>
            </div>
          )}
          {status === 'revealed' && (
            <div className="pr-note neutral">
              <Icon name="bulb" size={20} width={2} />
              <span>
                {t.revealed(bestSan)}
                <small>{t.revealedNote}</small>
              </span>
            </div>
          )}
          {hint && open && !wrong && (
            <div className="pr-note hint">
              <Icon name="bulb" size={20} width={2} />
              <span>{t.hintText}</span>
            </div>
          )}
        </div>

        {moved ? (
          <div className="pr-pair">
            <button type="button" className="ed-btn ed-btn--primary" onClick={onNext} autoFocus>
              {t.next}
            </button>
            <Link to={`/review/${puzzle.gameId}`} className="ed-btn ed-btn--secondary">
              {t.viewGameShort}
            </Link>
          </div>
        ) : (
          <div className="pr-actions">
            <div className="pr-pair">
              <button
                type="button"
                className="ed-btn ed-btn--secondary"
                onClick={() => setHint(true)}
                disabled={hint || status === 'checking'}
              >
                <Icon name="bulb" size={18} width={2} />
                {t.hint}
              </button>
            </div>
            <div className="pr-links">
              <button type="button" className="pr-link" onClick={reveal}>
                {t.reveal}
              </button>
              <button type="button" className="pr-link quiet" onClick={onSkip}>
                {t.skip}
              </button>
              <Link to={`/review/${puzzle.gameId}`} className="pr-link quiet">
                {t.viewGame}
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
