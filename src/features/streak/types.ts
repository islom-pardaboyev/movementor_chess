export type { Day, StreakResult } from '../../../shared/streak/types.ts'

export interface StreakState {
  streak: number
  best: number
  celebrate: number | null
  dismiss: () => void
}
