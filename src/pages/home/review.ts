import { Chess } from 'chess.js'
import { classify } from '../../analysis/classify.ts'
import type { GameInfo, MoveRow, PositionEval } from '../../analysis/types.ts'
import { lineWin, winsOf } from '../../analysis/winpct.ts'
import { loadComplete } from '../../lib/game.ts'
import { moveList } from '../../lib/pgn.ts'
import { mySide } from '../games/stats.ts'

export interface Slip {
  row: MoveRow
  label: string
  drop: number
  best: [string, string] | null
  bestSan: string
  before: number
  after: number
}

export interface LastReview {
  wins: number[]
  rows: MoveRow[]
  slips: Slip[]
}

const BAD = new Set(['mistake', 'blunder', 'miss'])
const MAX_SLIPS = 4

export const moveLabel = (r: MoveRow) => `${Math.ceil(r.ply / 2)}${r.color === 'w' ? '.' : '…'} ${r.san}`

function bestOf(fen: string, evaluation: PositionEval | undefined) {
  const uci = evaluation?.lines[0]?.pv[0]
  if (!uci) return { best: null, bestSan: '' }
  const best: [string, string] = [uci.slice(0, 2), uci.slice(2, 4)]
  try {
    const move = new Chess(fen).move({ from: best[0], to: best[1], promotion: uci[4] })
    return { best, bestSan: move.san }
  } catch {
    return { best: null, bestSan: '' }
  }
}

export async function lastReview(game: GameInfo, me: string): Promise<LastReview | null> {
  const evals = await loadComplete(game)
  if (!evals) return null
  const color = mySide(game, me)
  const parsed = moveList(game.pgn)
  const rows = classify(parsed.moves, parsed.fens, evals)
  const mine = (ply: number) => {
    const white = lineWin(evals[ply]?.lines[0])
    return Math.round(color === 'w' ? white : 100 - white)
  }
  const slips = rows
    .filter((r) => r.color === color && BAD.has(r.quality))
    .sort((a, b) => b.loss - a.loss)
    .slice(0, MAX_SLIPS)
    .sort((a, b) => a.ply - b.ply)
    .map((row) => ({
      row,
      label: moveLabel(row),
      drop: Math.round(row.loss),
      before: mine(row.ply - 1),
      after: mine(row.ply),
      ...bestOf(parsed.fens[row.ply - 1]!, evals[row.ply - 1]),
    }))
  return { wins: winsOf(evals, parsed.fens.length), rows: rows.filter((r) => r.color === color), slips }
}
