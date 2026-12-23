import type { PieceSymbol } from 'chess.js'
export type Quality =
  | 'brilliant'
  | 'great'
  | 'tricky'
  | 'book'
  | 'best'
  | 'excellent'
  | 'good'
  | 'inaccuracy'
  | 'mistake'
  | 'miss'
  | 'blunder'
export type Color = 'w' | 'b'

export interface Line {
  cp?: number
  mate?: number
  pv: string[]
  depth?: number
  seldepth?: number
  nodes?: number
  nps?: number
  time?: number
  wdl?: [number, number, number]
}
export interface PositionEval {
  lines: Line[]
}

export interface GameInfo {
  id: string
  pgn: string
  white: string
  black: string
  result: string
  opening: string
  timeClass: string
  date: number
  url?: string
  me?: string
  whiteRating?: number
  blackRating?: number
  whiteResult?: string
  blackResult?: string
  accW?: number
  accB?: number
}

export interface MoveRow {
  ply: number
  color: Color
  san: string
  uci: string
  quality: Quality
  loss: number
}

export interface Summary {
  accuracy: Record<Color, number | null>
  counts: Record<Color, Record<Quality, number>>
}

export type Via = 'fork' | 'pin' | 'skewer' | 'discovered' | 'free'
export type Prize = PieceSymbol | 'x' | 'm'

export type Fact =
  | { k: 'mate' | 'check' | 'castle' | 'mateThreat' | 'allowsCastleLoss' | 'forceCastleLoss' | 'develops' | 'center' }
  | { k: 'capture' | 'promo' | 'sacrifice' | 'attacks' | 'escapes' | 'hanging'; p: PieceSymbol }
  | { k: 'fork'; a: PieceSymbol; b: PieceSymbol }
  | { k: 'pin' | 'skewer'; a: PieceSymbol; b: PieceSymbol }
  | { k: 'discovered'; p: PieceSymbol }
  | { k: 'givesMate' | 'allowsMate' | 'missedMate'; n: number }
  | { k: 'wins' | 'allowsWin' | 'missedWin'; p: Prize; via: Via | null }

export type Tone = 'best' | 'threat' | 'danger' | 'idea'
export interface Mark {
  from: string
  to: string
  tone: Tone
}

export interface Insight {
  facts: Fact[]
  arrows: Mark[]
}

export interface Offer {
  piece: PieceSymbol
  accept: string
  fen: string
}

export interface Sacrifice {
  piece: PieceSymbol
  accept: string
  reply: string
  threats: Fact[]
  tactic: Fact[]
  outcome: 'mate' | 'material' | 'regain' | 'position'
  mate?: number
  eval: string
  line: string[]
  arrows: Mark[]
}
