export type Day = string

export interface StreakDoc {
  streak: number
  best: number
  lastDay: Day
  streakUntil: Day | ''
}

export interface StreakResult {
  streak: number
  best: number
  incremented: boolean
}
