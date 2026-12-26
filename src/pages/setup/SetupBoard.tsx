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
  const mine = side ?? 'w'
  const theirs = mine === 'w' ? 'b' : 'w'
  const player = (c: 'w' | 'b') => (
    <>
      <b>{sample ? (c === 'w' ? T.review.white : T.review.black) : c === 'w' ? game.white : game.black}</b>
      <span className="num muted">{c === 'w' ? game.whiteRating : game.blackRating}</span>
    </>
  )
  const outcome =
    game.result === '1/2-1/2'
      ? 'draw'
      : side && (game.result === '1-0' || game.result === '0-1')
        ? (game.result === '1-0') === (side === 'w')
          ? 'win'
          : 'loss'
        : null
  const d = new Date(game.date * 1000)
  const meta = [
    sample ? T.review.sampleOpening : game.opening,
    isChessCom(game) ? [capital(game.timeClass), timeControl(game.pgn)].filter(Boolean).join(' ') : '',
    t.halfMoves(moves.length),
    sample ? '' : T.games.dateY(d.getDate(), d.getMonth(), d.getFullYear()),
  ]
    .filter(Boolean)
    .join(', ')

  return (
    <section className="su-left">
      <Board
        fen={fens[at]!}
        last={move ? [move.from, move.to] : null}
        quality={rows[at - 1]?.quality ?? null}
        flipped={side === 'b'}
        theme={theme}
        label={running && !done ? t.boardNow : t.finalPos}
      />
      <p className="su-players">
        {player(mine)}
        <span className="muted">–</span>
        {player(theirs)}
      </p>
      <p className="su-meta muted num">
        {meta}
        {outcome && (
          <>
            {'. '}
            <b className={`su-res ${outcome}`}>{{ win: u.youWin, draw: u.youDraw, loss: u.youLoss }[outcome]}</b>
          </>
        )}
      </p>
    </section>
  )
}
