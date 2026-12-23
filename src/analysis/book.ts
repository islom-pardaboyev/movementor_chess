import { NAMES, POSITIONS } from './openings.data.ts'
import { positionKey } from './position-key.ts'

let positions: Set<string> | null = null
let names: Map<string, string> | null = null
const inBook = (fen: string) => (positions ??= new Set(POSITIONS.split(' '))).has(positionKey(fen))

export function isBookMove(before: string, after: string, ply: number): boolean {
  return (ply === 0 || inBook(before)) && inBook(after)
}

export function openingName(fens: string[]): string | null {
  names ??= new Map(NAMES.split('\n').map((l) => l.split('\t') as [string, string]))
  for (let i = fens.length - 1; i > 0; i--) {
    const name = names.get(positionKey(fens[i]!))
    if (name) return name
  }
  return null
}
