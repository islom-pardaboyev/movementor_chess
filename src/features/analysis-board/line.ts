import { Chess, type Move } from 'chess.js'
import { positionProblems, START_FEN } from '../drills/editor.ts'
import type { Line, Outcome } from './types.ts'

export function startFen(fen: string | null): string {
  if (!fen || positionProblems(fen).some((p) => p !== 'over')) return START_FEN
  try {
    return new Chess(fen).fen()
  } catch {
    return START_FEN
  }
}

export const newLine = (start: string): Line => ({ start, moves: [], at: 0 })

export const fenAt = (line: Line) => (line.at ? line.moves[line.at - 1]!.after : line.start)

export const goTo = (line: Line, at: number): Line => ({ ...line, at: Math.max(0, Math.min(line.moves.length, at)) })

export function playMove(line: Line, from: string, to: string, promotion?: string): Line {
  let move: Move
  try {
    move = new Chess(fenAt(line)).move({ from, to, promotion })
  } catch {
    return line
  }
  if (line.moves[line.at]?.lan === move.lan) return goTo(line, line.at + 1)
  return { ...line, moves: [...line.moves.slice(0, line.at), move], at: line.at + 1 }
}

export function outcomeOf(fen: string): Outcome | null {
  const game = new Chess(fen)
  if (game.isCheckmate()) return 'mate'
  if (game.isStalemate()) return 'stalemate'
  return game.isDraw() ? 'draw' : null
}
