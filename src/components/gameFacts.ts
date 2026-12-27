import { useMemo } from 'react'
import type { GameInfo } from '../analysis/types.ts'
import { useT } from '../i18n/index.tsx'
import { termination } from '../lib/chesscom.ts'
import { capital } from '../lib/game.ts'
import { moveList } from '../lib/pgn.ts'
import { mySide, opponentOf, opponentRating, outcomeOf } from '../pages/games/stats.ts'

function minutes(pgn: string) {
  const seconds = Number(/\[TimeControl "(\d+)(?:\+\d+)?"\]/.exec(pgn)?.[1])
  return seconds >= 60 ? Math.round(seconds / 60) : null
}

export function useGameFacts(g: GameInfo, me: string) {
  const { t: T } = useT()
  const t = T.games
  const u = T.ui.games
  const parsed = useMemo(() => {
    try {
      return moveList(g.pgn)
    } catch {
      return null
    }
  }, [g.pgn])
  const side = mySide(g, me)
  const outcome = outcomeOf(g, me)
  const term = termination(g)
  const date = new Date(g.date * 1000)
  const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
  const mins = minutes(g.pgn)
  const moves = parsed ? Math.ceil(parsed.moves.length / 2) : 0
  return {
    fen: parsed?.fens.at(-1),
    side,
    outcome,
    opponent: opponentOf(g, me),
    rating: opponentRating(g, me),
    result: outcome ? { win: u.youWin, draw: u.youDraw, loss: u.youLoss }[outcome] : '',
    letter: outcome ? t.letters[outcome === 'win' ? 0 : outcome === 'draw' ? 1 : 2] : '?',
    meta: [
      side === 'w' ? u.sideW : u.sideB,
      `${capital(g.timeClass)}${mins ? ` ${u.minutes(mins)}` : ''}`,
      moves > 0 ? t.moves(moves) : '',
      time,
    ]
      .filter(Boolean)
      .join(', '),
    end: [g.opening, term ? t.term[term] : ''].filter(Boolean).join(', '),
  }
}
