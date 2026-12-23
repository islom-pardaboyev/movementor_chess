import { classify } from '../../analysis/classify.ts'
import type { GameInfo } from '../../analysis/types.ts'
import { loadComplete } from '../../lib/game.ts'
import { moveList } from '../../lib/pgn.ts'
import { mySide } from '../games/stats.ts'

export interface KeyMoment {
  move: number
  san: string
  loss: number
}

const BAD = new Set(['mistake', 'blunder', 'miss'])

export async function keyMoment(g: GameInfo, me: string): Promise<KeyMoment | null> {
  const evals = await loadComplete(g)
  if (!evals) return null
  const color = mySide(g, me)
  const p = moveList(g.pgn)
  let best: KeyMoment | null = null
  for (const r of classify(p.moves, p.fens, evals)) {
    if (r.color !== color || !BAD.has(r.quality) || (best && r.loss <= best.loss)) continue
    best = { move: Math.ceil(r.ply / 2), san: r.san, loss: Math.round(r.loss) }
  }
  return best
}
