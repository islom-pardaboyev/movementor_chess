import { Chess, type Move } from 'chess.js'
import { materialOffered } from '../../analysis/classify.ts'
import type { Candidate, YearGame } from './types.ts'

export type ScanGame = Pick<YearGame, 'id' | 'side' | 'outcome' | 'sans'>

const WORTH_A_LOOK = /^[QRBN]/

export function candidatesOf({ id, side, outcome, sans }: ScanGame): Candidate[] {
  const out: Candidate[] = []
  const board = new Chess()
  const mine = side === 'w' ? 0 : 1
  for (let ply = 0; ply < sans.length; ply++) {
    let move: Move
    try {
      move = board.move(sans[ply]!)
    } catch {
      return out
    }
    if (ply % 2 !== mine || !WORTH_A_LOOK.test(move.san)) continue
    const offered = materialOffered(board, move)
    if (offered) out.push({ gameId: id, ply, san: move.san, offered, won: outcome === 'win' })
  }
  return out
}

export function moveAt(sans: string[], ply: number): Move {
  const board = new Chess()
  let move = board.move(sans[0]!)
  for (let i = 1; i <= ply; i++) move = board.move(sans[i]!)
  return move
}
