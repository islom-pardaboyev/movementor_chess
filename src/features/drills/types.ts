import type { Move } from 'chess.js'
import type { Color } from '../../analysis/types.ts'
import type { Drill, Goal, Verdict } from '../../../shared/drills/types.ts'

export type Strength = 'easy' | 'medium' | 'max'

export interface Setup {
  fen: string
  goal: Goal | null
  moves: number | null
  solution?: string[] | null
}

export interface DrillGame {
  fen: string
  user: Color
  last: [string, string] | null
  sans: string[]
  moves: Move[]
  status: Verdict | 'over'
  thinking: boolean
  engineError: boolean
  hint: [string, string] | null
  play: (from: string, to: string, promotion?: string) => void
  undo: () => void
  restart: () => void
  askHint: () => void
}

export type DrillsState = { status: 'loading' } | { status: 'ready'; drills: Drill[] } | { status: 'error' }
