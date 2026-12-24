import { brilliantAt } from '../../analysis/classify.ts'
import { offerOf, sacrificeOf } from '../../analysis/sacrifice.ts'
import type { PositionEval } from '../../analysis/types.ts'
import { lineWin } from '../../analysis/winpct.ts'
import { moveAt } from './scan.ts'
import type { BrilliantMove, Candidate } from './types.ts'

export type Evaluate = (fen: string, depth: number) => Promise<PositionEval>

const QUICK_DEPTH = 8
const DEEP_DEPTH = 16
const HOPELESS = 32
const CRUSHING = 90
const BONUS = { mate: 14, position: 7, material: 4, regain: 0 }

export async function judge(c: Candidate, sans: string[], evaluate: Evaluate): Promise<BrilliantMove | null> {
  const move = moveAt(sans, c.ply)
  const own = (e: PositionEval) => (move.color === 'w' ? lineWin(e.lines[0]) : 100 - lineWin(e.lines[0]))
  if (own(await evaluate(move.after, QUICK_DEPTH)) < HOPELESS) return null
  if (own(await evaluate(move.before, QUICK_DEPTH)) > CRUSHING) return null
  const before = await evaluate(move.before, DEEP_DEPTH)
  const after = await evaluate(move.after, DEEP_DEPTH)
  if (!brilliantAt(move, c.ply, before, after)) return null
  const uci = move.from + move.to + (move.promotion ?? '')
  const offer = offerOf(move.before, uci)
  if (!offer) return null
  const story = sacrificeOf(move.before, uci, (await evaluate(offer.fen, DEEP_DEPTH)).lines[0])
  if (!story) return null
  const surprise = (100 - own(before)) / 10
  return {
    gameId: c.gameId,
    fen: move.before,
    from: move.from,
    to: move.to,
    color: move.color,
    no: Math.floor(c.ply / 2) + 1,
    san: move.san,
    piece: story.piece,
    accept: story.accept,
    reply: story.reply,
    outcome: story.outcome,
    mate: story.mate,
    score: c.offered * 2 + BONUS[story.outcome] + surprise + (c.won ? 12 : 0),
  }
}
