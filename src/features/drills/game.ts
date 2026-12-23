import { Chess } from 'chess.js'
import { verdict } from '../../../shared/drills/rules.ts'
import type { Color } from '../../analysis/types.ts'
import type { DrillGame, Setup, Strength } from './types.ts'

export const STRENGTHS: Record<Strength, { skill: number; depth: number }> = {
  easy: { skill: 0, depth: 4 },
  medium: { skill: 8, depth: 8 },
  max: { skill: 20, depth: 16 },
}

export const toMove = (uci: string) => ({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })

export function sanMove(fen: string, san: string) {
  const m = new Chess(fen).move(san)
  return m.from + m.to + (m.promotion ?? '')
}

export function replay(setup: Setup, moves: readonly string[]) {
  const game = new Chess(setup.fen)
  const user: Color = game.turn()
  for (const m of moves) game.move(toMove(m))
  const status: DrillGame['status'] = setup.goal
    ? verdict({ goal: setup.goal, moves: setup.moves, solution: setup.solution }, game, user)
    : game.isGameOver()
      ? 'over'
      : 'playing'
  return { game, user, status }
}

export const undoMoves = (moves: readonly string[]) => moves.slice(0, moves.length % 2 ? -1 : -2)
