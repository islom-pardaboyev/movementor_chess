import { accuracy } from './accuracy.ts'
import type { Color, MoveRow } from './types.ts'

export type Phase = 'opening' | 'middlegame' | 'endgame'
export const PHASES: Phase[] = ['opening', 'middlegame', 'endgame']

const OPENING_PLIES = 20
const ENDGAME_MATERIAL = 26

const VALUE: Record<string, number> = { n: 3, b: 3, r: 5, q: 9 }

export function pieceMaterial(fen: string): number {
  let sum = 0
  for (const ch of fen.split(' ')[0]!) sum += VALUE[ch.toLowerCase()] ?? 0
  return sum
}

export function phaseOf(ply: number, fenBefore: string): Phase {
  if (ply <= OPENING_PLIES) return 'opening'
  return pieceMaterial(fenBefore) <= ENDGAME_MATERIAL ? 'endgame' : 'middlegame'
}

export function phaseAccuracy(rows: MoveRow[], fens: string[]): Record<Color, Record<Phase, number | null>> {
  const losses: Record<Color, Record<Phase, number[]>> = {
    w: { opening: [], middlegame: [], endgame: [] },
    b: { opening: [], middlegame: [], endgame: [] },
  }
  for (const r of rows) {
    const fen = fens[r.ply - 1]
    if (fen) losses[r.color][phaseOf(r.ply, fen)].push(r.loss)
  }
  const out = (c: Color) => ({
    opening: accuracy(losses[c].opening),
    middlegame: accuracy(losses[c].middlegame),
    endgame: accuracy(losses[c].endgame),
  })
  return { w: out('w'), b: out('b') }
}
