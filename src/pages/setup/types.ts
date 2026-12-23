import type { GameInfo } from '../../analysis/types.ts'
import type { Prefs } from '../../lib/types.ts'

export type Load = { s: 'loading' } | { s: 'missing' } | { s: 'ok'; game: GameInfo; saved: boolean; used: Prefs | null }
export type Phase = 'setup' | 'running' | 'done' | 'error'
