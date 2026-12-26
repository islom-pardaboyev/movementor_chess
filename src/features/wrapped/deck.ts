import type { CardId, WrappedData } from './types.ts'

export function deckOf(d: WrappedData): CardId[] {
  const cards: [CardId, unknown][] = [
    ['intro', true],
    ['total', true],
    ['time', d.time],
    ['piece', d.moves],
    ['square', d.moves],
    ['opening', d.line],
    ['think', d.think],
    ['comeback', d.comeback],
    ['rivals', d.nemesis],
    ['mates', d.mates],
    ['brilliant', true],
    ['rating', d.rating],
    ['style', d.legend || Object.values(d.style).some((v) => v !== null)],
    ['summary', true],
  ]
  return cards.filter(([, on]) => on).map(([id]) => id)
}

export const climbed = (d: WrappedData) => !!d.rating && d.rating.now > d.rating.start
export const isQuiet = (d: WrappedData) => d.brilliant.status === 'none' || d.brilliant.status === 'failed'
