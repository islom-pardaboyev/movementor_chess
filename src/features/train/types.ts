import type { Color } from '../../analysis/types.ts'

export interface Puzzle {
  id: string
  gameId: string
  ply: number
  fen: string
  color: Color
  best: string
  accept: string[]
  played: string
  topWin: number
  loss: number
  opponent: string
  last: [string, string] | null
}

export type PuzzlesState = { status: 'loading' } | { status: 'ready'; puzzles: Puzzle[] } | { status: 'error' }

export type Outcome = 'solved' | 'revealed' | 'skipped'

export interface Tally {
  solved: number
  revealed: number
  skipped: number
}
