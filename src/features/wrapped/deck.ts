import type { CardId, WrappedData } from './types.ts'

export type Tone = 'light' | 'dark' | 'split'

export function deckOf(d: WrappedData): CardId[] {
  const cards: [CardId, unknown][] = [
    ['intro', true],
    ['games', true],
    ['rating', d.rating],
    ['time', d.time],
    ['openings', d.white || d.black],
    ['nemesis', d.nemesis],
    ['best', d.bestWin],
    ['brilliant', true],
    ['legend', d.legend],
    ['summary', true],
  ]
  return cards.filter(([, on]) => on).map(([id]) => id)
}

export type Grade = 'brilliant' | 'great' | 'best' | 'good' | 'book' | 'inaccuracy' | 'blunder'

const GRADES: Partial<Record<CardId, Grade>> = {
  games: 'good',
  time: 'inaccuracy',
  openings: 'book',
  nemesis: 'blunder',
  best: 'great',
  legend: 'best',
}

export const climbed = (d: WrappedData) => !!d.rating && d.rating.now > d.rating.start
export const isQuiet = (d: WrappedData) => d.brilliant.status === 'none' || d.brilliant.status === 'failed'

export function gradeOf(id: CardId, d: WrappedData): Grade | null {
  if (id === 'rating') return climbed(d) ? 'great' : 'good'
  if (id === 'brilliant') return isQuiet(d) ? 'best' : 'brilliant'
  return GRADES[id] ?? null
}
