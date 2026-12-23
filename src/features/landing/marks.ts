import type { Quality } from '../../analysis/types.ts'

export const MARKS: Record<Quality, string> = {
  brilliant: '!!',
  great: '!',
  tricky: '!?',
  book: '≡',
  best: '★',
  excellent: '✓✓',
  good: '✓',
  inaccuracy: '?!',
  mistake: '?',
  miss: '✕',
  blunder: '??',
}
