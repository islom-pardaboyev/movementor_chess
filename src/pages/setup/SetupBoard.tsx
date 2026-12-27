import type { Move } from 'chess.js'
import type { GameInfo, MoveRow } from '../../analysis/types.ts'
import { Board } from '../../components/Board.tsx'
import { useT } from '../../i18n/index.tsx'
import { capital, isChessCom, timeControl } from '../../lib/game.ts'
import { useTheme } from '../../lib/theme.ts'

interface Props {
  game: GameInfo
  moves: Move[]
  fens: string[]
  rows: MoveRow[]
  running: boolean
  done: boolean
  side: 'w' | 'b' | null
}

export function SetupBoard({ game, moves, fens, rows, running, done, side }: Props) {
  const { t: T } = useT()
  const t = T.ui.setup
  const u = T.ui.games
  const theme = useTheme()
  const sample = game.id === 'sample'
  const at = running && !done ? rows.length : moves.length
  const move = at > 0 ? moves[at - 1] : undefined
  const name = (c: 'w' | 'b') =>
    sample ? (c === 'w' ? T.review.white : T.review.black) : c === 'w' ? game.white : game.black
  const outcome =
    game.result === '1/2-1/2'
      ? 'draw'
      : side && (game.result === '1-0' || game.result === '0-1')
        ? (game.result === '1-0') === (side === 'w')
          ? 'win'
          : 'loss'
        : null
  const title =
    side && outcome
      ? T.ui.home.lastTitle(name(side === 'w' ? 'b' : 'w'), outcome).join('')
      : `${name('w')} – ${name('b')}`
  const d = new Date(game.date * 1000)
  const meta = [
    side === 'w' ? u.sideW : side === 'b' ? u.sideB : '',
    isChessCom(game) ? [capital(game.timeClass), timeControl(game.pgn)].filter(Boolean).join(' ') : '',
    T.games.moves(Math.ceil(moves.length / 2)),
    sample ? '' : T.games.dateY(d.getDate(), d.getMonth(), d.getFullYear()),
  ]
    .filter(Boolean)
    .join(', ')
  const opening = sample ? T.review.sampleOpening : game.opening

  return (
    <section className="su-left">
      <Board
        fen={fens[at]!}
        last={move ? [move.from, move.to] : null}
        quality={rows[at - 1]?.quality ?? null}
        flipped={side === 'b'}
        theme={theme}
        coords={false}
        label={running && !done ? t.boardNow : t.finalPos}
      />
      <div className="su-game">
        <div className="su-title">
          {outcome && (
            <span className={`su-res ${outcome}`} title={{ win: u.youWin, draw: u.youDraw, loss: u.youLoss }[outcome]}>
              {T.games.letters[outcome === 'win' ? 0 : outcome === 'draw' ? 1 : 2]}
            </span>
          )}
          <h2>{title}</h2>
        </div>
        {opening && <p>{opening}</p>}
        <p className="muted num">{meta}</p>
      </div>
    </section>
  )
}
