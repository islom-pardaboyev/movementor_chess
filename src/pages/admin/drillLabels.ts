import { groupOf } from '../../../shared/drills/rules.ts'
import type { Category } from '../../../shared/drills/types.ts'

export const NAMES: Record<Category, string> = {
  attacking: 'Attack',
  defending: 'Defence',
  imbalances: 'Imbalance',
  checkmates: 'Mate',
  pawn: 'Pawn',
  minor: 'Minor piece',
  rook: 'Rook',
  queen: 'Queen',
}
export const LEVEL_NAMES = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' }
export const GOAL_NAMES = { win: 'Win', draw: 'Draw', best: 'Best move' }
export const categoryName = (c: Category) =>
  `${groupOf(c) === 'drills' ? 'Drills' : 'Endgames'}, ${NAMES[c].toLowerCase()}`
export const ERRORS = {
  duplicate: 'This position is already in the list.',
  full: 'The list is full.',
  'not-found': 'This drill no longer exists. Reload the page.',
  failed: "Couldn't save. Try again.",
}
