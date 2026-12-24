import type { PieceSymbol } from 'chess.js'
import type { Color } from '../../analysis/types.ts'

export const SIZE = 100
export interface Spot {
  f: number
  r: number
}
export interface Man extends Spot {
  type: PieceSymbol
  color: Color
}

const turn = ({ f, r }: Spot, flipped: boolean): Spot => (flipped ? { f: 7 - f, r: 7 - r } : { f, r })

export const at = (square: string, flipped: boolean): Spot =>
  turn({ f: 'abcdefgh'.indexOf(square[0]!), r: 8 - Number(square[1]) }, flipped)

export function menOf(fen: string, flipped: boolean): Man[] {
  const men: Man[] = []
  fen
    .split(' ')[0]!
    .split('/')
    .forEach((row, r) => {
      let f = 0
      for (const ch of row) {
        if (/\d/.test(ch)) f += Number(ch)
        else {
          const type = ch.toLowerCase() as PieceSymbol
          men.push({ type, color: ch === type ? 'b' : 'w', ...turn({ f, r }, flipped) })
          f++
        }
      }
    })
  return men
}
