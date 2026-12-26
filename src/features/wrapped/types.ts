import type { PieceSymbol } from 'chess.js'
import type { Color, Sacrifice } from '../../analysis/types.ts'
import type { RawGame } from '../../lib/chesscom.ts'

export type Mode = 'blitz' | 'rapid' | 'bullet' | 'daily'
export type Outcome = 'win' | 'draw' | 'loss'

export interface YearGame {
  id: string
  raw: RawGame
  mode: Mode
  rated: boolean
  side: Color
  outcome: Outcome
  mated: boolean
  me: string
  foe: string
  rating: number
  foeRating: number
  start: number
  end: number
  month: number
  opening: string
  sans: string[]
}

export interface Rating {
  mode: Mode
  line: (number | null)[]
  start: number
  startMonth: number
  now: number
  peak: number
  peakMonth: number
}

export interface PlayTime {
  hours: number[]
  day: number
  night: number
  bullet: boolean
  peak: number
  late: number
  winBefore: number | null
  winAfter: number | null
}

export interface MonthResult {
  win: number
  draw: number
  loss: number
}

export interface Moves {
  pieces: Record<'k' | 'q' | 'r' | 'b' | 'n', number>
  visits: number[]
  top: { square: string; count: number; piece: PieceSymbol }
  least: { square: string; count: number }
}

export interface FavouriteLine {
  side: Color
  total: number
  moves: string[]
  n: number
  name: string
  win: number
}

export interface Think {
  seconds: number
  median: number
  move: number
  gameId: string
  end: number
  outcome: Outcome
}

export interface Mates {
  n: number
  piece: PieceSymbol
  count: number
  fastest: number
}

export interface Streak {
  n: number
  from: number
  to: number
}

export interface Style {
  attack: number | null
  speed: number | null
  night: number | null
}

export interface Comeback {
  count: number
  best: {
    gameId: string
    foe: string
    end: number
    ply: number
    deficit: number
    balance: number[]
    mated: boolean
  }
}

export interface Opening {
  name: string
  games: number
  win: number
  fen: string
  move: [string, string]
}

export interface Nemesis {
  name: string
  win: number
  draw: number
  loss: number
}

export interface BestWin {
  id: string
  name: string
  their: number
  mine: number
  mode: Mode
  day: number
  month: number
}

export type LegendId = 'tal' | 'capablanca' | 'petrosian' | 'fischer' | 'kasparov' | 'karpov' | 'morphy' | 'carlsen'
export interface Legend {
  id: LegendId
  value: number
}

export type QuietKind = 'mates' | 'wins' | 'games'

export interface YearData {
  user: string
  year: number
  games: { total: number; win: number; draw: number; loss: number; modes: Record<Mode, number> }
  hoursPerGame: number
  rating: Rating | null
  time: PlayTime | null
  white: Opening | null
  black: Opening | null
  nemesis: Nemesis | null
  bestWin: BestWin | null
  quiet: { kind: QuietKind; n: number }
  legend: Legend | null
  months: MonthResult[]
  hours: number
  moves: Moves | null
  line: FavouriteLine | null
  think: Think | null
  mates: Mates | null
  streak: Streak | null
  versus: Outcome[]
  style: Style
}

export interface BrilliantMove {
  gameId: string
  fen: string
  from: string
  to: string
  color: Color
  no: number
  san: string
  piece: PieceSymbol
  accept: string
  reply: string
  outcome: Sacrifice['outcome']
  mate?: number
  score: number
}

export type Brilliant =
  | { status: 'searching'; checked: number; total: number }
  | { status: 'ready'; move: BrilliantMove }
  | { status: 'none' }
  | { status: 'failed' }

export interface WrappedData extends YearData {
  brilliant: Brilliant
  comeback: Comeback | null
}

export type CardId =
  | 'intro'
  | 'total'
  | 'time'
  | 'piece'
  | 'square'
  | 'opening'
  | 'think'
  | 'comeback'
  | 'rivals'
  | 'mates'
  | 'brilliant'
  | 'rating'
  | 'style'
  | 'summary'

export interface Candidate {
  gameId: string
  ply: number
  san: string
  offered: number
  won: boolean
}
