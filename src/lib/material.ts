import type { PieceType } from '../pieces/catalog.ts'

const VAL: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9 }
const START: Record<string, number> = { p: 8, n: 2, b: 2, r: 2, q: 1 }
const ORDER: PieceType[] = ['q', 'r', 'b', 'n', 'p']

interface Material {
  diff: number
  byWhite: PieceType[]
  byBlack: PieceType[]
}

export function material(fen: string): Material {
  const board = fen.split(' ')[0]!
  const have: Record<string, number> = {}
  for (const ch of board) if (/[a-zA-Z]/.test(ch)) have[ch] = (have[ch] ?? 0) + 1
  const byWhite: PieceType[] = []
  const byBlack: PieceType[] = []
  let w = 0
  let b = 0
  for (const p of ORDER) {
    w += (have[p.toUpperCase()] ?? 0) * VAL[p]!
    b += (have[p] ?? 0) * VAL[p]!
    for (let i = Math.max(0, START[p]! - (have[p] ?? 0)); i > 0; i--) byWhite.push(p)
    for (let i = Math.max(0, START[p]! - (have[p.toUpperCase()] ?? 0)); i > 0; i--) byBlack.push(p)
  }
  return { diff: w - b, byWhite, byBlack }
}
