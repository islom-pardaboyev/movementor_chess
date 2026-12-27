import type { GameInfo, PositionEval } from '../../analysis/types.ts'
import type { Prefs } from '../../lib/types.ts'

export type Load =
  { s: 'loading' } | { s: 'missing' } | { s: 'ok'; game: GameInfo; saved: PositionEval[] | null; used: Prefs | null }
export type Phase = 'setup' | 'running' | 'done' | 'error'
