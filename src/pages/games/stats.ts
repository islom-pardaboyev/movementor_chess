import type { GameInfo, MoveRow } from '../../analysis/types.ts'

type Outcome = 'win' | 'draw' | 'loss'

export interface RowStatus {
  wins?: number[]
  rows?: MoveRow[]
  acc: number | null
  reviewed: boolean
  bl: number | null
  mi: number | null
}

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase()

export const mySide = (g: GameInfo, me: string): 'w' | 'b' => (same(g.black, me) ? 'b' : 'w')

export function outcomeOf(g: GameInfo, me: string): Outcome | null {
  if (g.result === '1/2-1/2') return 'draw'
  if (g.result !== '1-0' && g.result !== '0-1') return null
  return (g.result === '1-0') === same(g.white, me) ? 'win' : 'loss'
}

export const opponentOf = (g: GameInfo, me: string) => (mySide(g, me) === 'w' ? g.black : g.white)
export const opponentRating = (g: GameInfo, me: string) => (mySide(g, me) === 'w' ? g.blackRating : g.whiteRating)
const myRating = (g: GameInfo, me: string) => (mySide(g, me) === 'w' ? g.whiteRating : g.blackRating)

export function tally(games: GameInfo[], me: string): Record<Outcome, number> {
  const out: Record<Outcome, number> = { win: 0, draw: 0, loss: 0 }
  for (const g of games) {
    const o = outcomeOf(g, me)
    if (o) out[o]++
  }
  return out
}

export function averageAccuracy(games: GameInfo[], statuses: Record<string, RowStatus>): number | null {
  const accs = games.map((g) => statuses[g.id]?.acc).filter((a): a is number => a != null)
  return accs.length ? accs.reduce((a, b) => a + b, 0) / accs.length : null
}

export function accuracySeries(games: GameInfo[], statuses: Record<string, RowStatus>, max = 12): number[] {
  return games
    .slice()
    .sort((a, b) => a.date - b.date)
    .map((g) => statuses[g.id]?.acc)
    .filter((a): a is number => a != null)
    .slice(-max)
}

export const isNotReviewed = (g: GameInfo, statuses: Record<string, RowStatus>) => {
  const s = statuses[g.id]
  return !!s && !s.reviewed
}

export const notReviewedCount = (games: GameInfo[], statuses: Record<string, RowStatus>) =>
  games.filter((g) => isNotReviewed(g, statuses)).length

interface RatingChange {
  now: number
  delta: number | null
  since: number | null
}

export function rapidRating(games: GameInfo[], me: string): RatingChange | null {
  const list = games
    .filter((g) => g.timeClass === 'rapid' && myRating(g, me) !== undefined)
    .sort((a, b) => b.date - a.date)
  const newest = list[0]
  if (!newest) return null
  const now = myRating(newest, me)!
  const oldest = list.length > 1 ? list[list.length - 1]! : null
  return { now, delta: oldest ? now - myRating(oldest, me)! : null, since: oldest ? oldest.date : null }
}

interface DayGroup {
  key: string
  date: Date
  today: boolean
  games: GameInfo[]
}

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`

export function groupByDay(games: GameInfo[], now = new Date()): DayGroup[] {
  const today = dayKey(now)
  const groups = new Map<string, DayGroup>()
  for (const g of games) {
    const date = new Date(g.date * 1000)
    const key = dayKey(date)
    let grp = groups.get(key)
    if (!grp) {
      grp = { key, date, today: key === today, games: [] }
      groups.set(key, grp)
    }
    grp.games.push(g)
  }
  return [...groups.values()]
}
