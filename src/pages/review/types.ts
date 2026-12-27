import type { Move } from 'chess.js'
import type { GameInfo, PositionEval } from '../../analysis/types.ts'
import type { material } from '../../lib/material.ts'
import type { Profile } from '../../lib/types.ts'
import type { Theme } from '../../pieces/catalog.ts'

export type Load =
  { s: 'loading' } | { s: 'missing' } | { s: 'ok'; id: string; game: GameInfo; evals: PositionEval[] | null }
export type Tab = 'moves' | 'engine' | 'summary'

export interface Moment {
  mode: 'try' | 'best' | 'why'
  at: number
}

export interface Branch {
  from: number
  moves: Move[]
  at: number
}

export interface PlayerProps {
  name: string
  c: 'w' | 'b'
  mat: ReturnType<typeof material>
  theme: Theme
  profile?: Profile
  rating?: number
  accuracy: number | null
  best: boolean
  mine: boolean
}
