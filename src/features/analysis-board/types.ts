import type { Move } from 'chess.js'

export interface Line {
  start: string
  moves: Move[]
  at: number
}

export type Outcome = 'mate' | 'stalemate' | 'draw'
