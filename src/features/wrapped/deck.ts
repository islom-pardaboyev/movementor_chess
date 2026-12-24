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

export const climbed = (d: WrappedData) => !!d.rating && d.rating.now > d.rating.start
export const isQuiet = (d: WrappedData) => d.brilliant.status === 'none' || d.brilliant.status === 'failed'
