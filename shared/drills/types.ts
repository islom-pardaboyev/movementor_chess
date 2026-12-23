export const DRILL_CATEGORIES = ['attacking', 'defending', 'imbalances'] as const
export const ENDGAME_CATEGORIES = ['checkmates', 'pawn', 'minor', 'rook', 'queen'] as const
export const CATEGORIES = [...DRILL_CATEGORIES, ...ENDGAME_CATEGORIES] as const
export const GOALS = ['win', 'draw', 'best'] as const
export const LEVELS = ['beginner', 'intermediate', 'advanced'] as const

export type Category = (typeof CATEGORIES)[number]
export type Group = 'drills' | 'endgames'
export type Goal = (typeof GOALS)[number]
type Level = (typeof LEVELS)[number]

export interface Text {
  uz: string
  en: string
  ru: string
}

export interface DrillInput {
  category: Category
  goal: Goal
  level: Level
  fen: string
  title: Text
  hint: Text | null
  moves: number | null
  solution?: string[] | null
}

export interface Drill extends DrillInput {
  id: string
  hidden: boolean
}

export type Verdict = 'playing' | 'passed' | 'failed' | 'limit'

export type ParsedDrill = { ok: true; drill: DrillInput } | { ok: false; error: string }

export type ParsedImport = { ok: true; items: ParsedDrill[] } | { ok: false; error: string }

export type DrillAction =
  | { action: 'add'; drills: DrillInput[] }
  | { action: 'update'; id: string; drill: DrillInput }
  | { action: 'hide'; id: string; hidden: boolean }
  | { action: 'remove'; id: string }

export type DrillError = 'not-found' | 'duplicate' | 'full'
