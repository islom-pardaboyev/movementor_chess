import type { Day, StreakDoc } from '../streak/types.ts'
import type { SiteState } from '../site/types.ts'

export interface AccountRecord {
  uid: string
  email: string
  createdAt: number
  lastVisit: number | null
}

export interface RawData {
  accounts: AccountRecord[]
  streaks: Record<string, Pick<StreakDoc, 'streak' | 'best' | 'lastDay'>>
  reviews: { uid: string; at: number | null; username?: string }[]
}

export interface AdminUser {
  email: string
  createdAt: number
  lastVisit: number | null
  streak: number
  best: number
  today: number
  yesterday: number
  week: number
  days: { day: Day; count: number }[]
  reviews: number
}

export interface ChesscomUser {
  username: string
  reviews: number
  lastReview: number | null
  by: { email: string; count: number }[]
}

export interface Windows {
  day: number
  week: number
  month: number
}

interface AdminTotals {
  users: number
  visited: Windows
  registered: Windows
  activeStreaks: number
  streakSum: number
  longestStreak: number
  reviews: number
  reviewsToday: number
}

export interface DayPoint {
  day: Day
  registrations: number
  reviews: number
}

export interface Overview {
  totals: AdminTotals
  series: DayPoint[]
  users: AdminUser[]
  chesscom: ChesscomUser[]
}

export interface AdminData extends Overview {
  site: SiteState
  allowed: string[]
  feedbackNew: number
}

export type AdminAction =
  | { action: 'maintenance'; on: boolean; until: number | null; message: string }
  | { action: 'allow'; email: string }
  | { action: 'disallow'; email: string }

export interface AccessState {
  site: SiteState
  allowed: string[]
}

export type AdminError = 'unauthorized' | 'forbidden' | 'bad-request' | 'bad-email' | 'exists' | 'full' | 'server'

export interface UserQuery {
  search: string
  sort: Exclude<keyof AdminUser, 'days'>
  dir: 'asc' | 'desc'
  page: number
  size: number
}
