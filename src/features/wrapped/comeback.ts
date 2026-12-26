import { Chess, type Move, type PieceSymbol } from 'chess.js'
import type { Comeback, YearGame } from './types.ts'

export type ComebackGame = Pick<YearGame, 'id' | 'side' | 'outcome' | 'sans' | 'foe' | 'end' | 'mated'>

const VALUE: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }
const BEHIND = 5

export function comebackOf({ sans, side, outcome }: Pick<ComebackGame, 'sans' | 'side' | 'outcome'>) {
  if (outcome !== 'win') return null
  const board = new Chess()
  const balance: number[] = []
  let total = 0
  for (const san of sans) {
    let move: Move
    try {
      move = board.move(san)
    } catch {
      return null
    }
    const gain = (move.captured ? VALUE[move.captured] : 0) + (move.promotion ? VALUE[move.promotion] - 1 : 0)
    total += move.color === side ? gain : -gain
    balance.push(total)
  }
  let worst: { ply: number; deficit: number } | null = null
  for (let i = side === 'w' ? 0 : 1; i + 2 < balance.length; i += 2) {
    const deficit = -Math.max(balance[i]!, balance[i + 2]!)
    if (deficit >= BEHIND && (!worst || deficit > worst.deficit)) worst = { ply: i + 1, deficit }
  }
  return worst && { ...worst, balance }
}

export function findComeback(games: ComebackGame[]): Comeback | null {
  let count = 0
  let best: Comeback['best'] | null = null
  for (const game of games) {
    const found = comebackOf(game)
    if (!found) continue
    count++
    if (best && found.deficit < best.deficit) continue
    best = { ...found, gameId: game.id, foe: game.foe, end: game.end, mated: game.mated }
  }
  return best && { count, best }
}
