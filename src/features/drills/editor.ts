import { Chess } from 'chess.js'
import { positionError } from '../../../shared/drills/rules.ts'

export const EMPTY_FEN = '8/8/8/8/8/8/8/8 w - - 0 1'
export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
const FILES = 'abcdefgh'

export function readBoard(fen: string): Map<string, string> | null {
  const rows = fen.trim().split(/\s+/)[0]!.split('/')
  if (rows.length !== 8) return null
  const out = new Map<string, string>()
  for (let i = 0; i < 8; i++) {
    let f = 0
    for (const ch of rows[i]!) {
      if (/[1-8]/.test(ch)) f += Number(ch)
      else if (/[kqrbnp]/i.test(ch) && f < 8) out.set(FILES[f++]! + (8 - i), ch)
      else return null
    }
    if (f !== 8) return null
  }
  return out
}

export const sideOf = (fen: string): 'w' | 'b' => (fen.trim().split(/\s+/)[1] === 'b' ? 'b' : 'w')

export function writeFen(board: ReadonlyMap<string, string>, side: 'w' | 'b'): string {
  const rows = []
  for (let r = 8; r >= 1; r--) {
    let row = ''
    let empty = 0
    for (const f of FILES) {
      const p = board.get(f + r)
      if (!p) empty++
      else {
        row += (empty || '') + p
        empty = 0
      }
    }
    rows.push(row + (empty || ''))
  }
  return `${rows.join('/')} ${side} - - 0 1`
}

export type PositionProblem =
  | 'badFen'
  | 'noWhiteKing'
  | 'manyWhiteKings'
  | 'noBlackKing'
  | 'manyBlackKings'
  | 'pawnRank'
  | 'kingsTouch'
  | 'check'
  | 'over'
  | 'illegal'

export function positionProblems(fen: string): PositionProblem[] {
  const board = readBoard(fen)
  if (!board) return ['badFen']
  const out: PositionProblem[] = []
  const squares = (piece: string) => [...board].filter(([, p]) => p === piece).map(([sq]) => sq)
  const [white, black] = [squares('K'), squares('k')]
  if (white.length !== 1) out.push(white.length ? 'manyWhiteKings' : 'noWhiteKing')
  if (black.length !== 1) out.push(black.length ? 'manyBlackKings' : 'noBlackKing')
  if ([...board].some(([sq, p]) => p.toLowerCase() === 'p' && (sq[1] === '1' || sq[1] === '8'))) out.push('pawnRank')
  if (
    white.length === 1 &&
    black.length === 1 &&
    Math.abs(white[0]!.charCodeAt(0) - black[0]!.charCodeAt(0)) <= 1 &&
    Math.abs(Number(white[0]![1]) - Number(black[0]![1])) <= 1
  )
    out.push('kingsTouch')
  if (out.length || !positionError(fen)) return out
  try {
    return [new Chess(fen).isGameOver() ? 'over' : 'check']
  } catch {
    return ['illegal']
  }
}
