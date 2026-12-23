import { addDays, diffDays, MIN_VISIBLE } from '../streak/rules.ts'
import type { Day } from '../streak/types.ts'
import type { AdminUser, ChesscomUser, DayPoint, Overview, RawData, UserQuery, Windows } from './types.ts'

const SERIES_DAYS = 90
const USER_DAYS = 30
export const dayOf = (ms: number): Day => new Date(ms + 5 * 3600 * 1000).toISOString().slice(0, 10)

function byUsername(reviews: RawData['reviews'], emails: Map<string, string>): ChesscomUser[] {
  const names = new Map<string, { last: number | null; by: Map<string, number> }>()
  for (const r of reviews) {
    const name = typeof r.username === 'string' ? r.username.trim().slice(0, 40).toLowerCase() : ''
    if (!name) continue
    const entry = names.get(name) ?? { last: null, by: new Map<string, number>() }
    const email = emails.get(r.uid)!
    entry.by.set(email, (entry.by.get(email) ?? 0) + 1)
    if (r.at !== null) entry.last = Math.max(r.at, entry.last ?? 0)
    names.set(name, entry)
  }
  return [...names]
    .map(([username, { last, by }]) => {
      const list = [...by].map(([email, count]) => ({ email, count })).sort((a, b) => b.count - a.count)
      return { username, reviews: list.reduce((sum, x) => sum + x.count, 0), lastReview: last, by: list }
    })
    .sort((a, b) => b.reviews - a.reviews || a.username.localeCompare(b.username))
}

export function buildOverview({ accounts, streaks, reviews }: RawData, now = Date.now()): Overview {
  const today = dayOf(now)
  const windows = (times: (number | null)[]): Windows => {
    const ages = times.flatMap((t) => (t === null ? [] : [diffDays(dayOf(t), today)]))
    const within = (days: number) => ages.filter((a) => a < days).length
    return { day: within(1), week: within(7), month: within(30) }
  }

  const perUser = new Map(accounts.map((a) => [a.uid, { total: 0, days: new Map<Day, number>() }]))
  const live = reviews.filter((r) => perUser.has(r.uid))
  for (const r of live) {
    const mine = perUser.get(r.uid)!
    mine.total++
    if (r.at === null) continue
    const day = dayOf(r.at)
    if (diffDays(day, today) < USER_DAYS) mine.days.set(day, (mine.days.get(day) ?? 0) + 1)
  }

  const users: AdminUser[] = accounts.map((a) => {
    const s = streaks[a.uid]
    const alive = s && diffDays(s.lastDay, today) <= 1
    const mine = perUser.get(a.uid)!
    const days = [...mine.days].map(([day, count]) => ({ day, count })).sort((x, y) => y.day.localeCompare(x.day))
    return {
      email: a.email,
      createdAt: a.createdAt,
      lastVisit: a.lastVisit,
      streak: alive ? s.streak : 0,
      best: s?.best ?? 0,
      today: mine.days.get(today) ?? 0,
      yesterday: mine.days.get(addDays(today, -1)) ?? 0,
      week: days.reduce((sum, d) => sum + (diffDays(d.day, today) < 7 ? d.count : 0), 0),
      days,
      reviews: mine.total,
    }
  })

  const series: DayPoint[] = Array.from({ length: SERIES_DAYS }, (_, i) => ({
    day: addDays(today, i - SERIES_DAYS + 1),
    registrations: 0,
    reviews: 0,
  }))
  const points = new Map(series.map((p) => [p.day, p]))
  for (const a of accounts) {
    const p = points.get(dayOf(a.createdAt))
    if (p) p.registrations++
  }
  for (const r of live) {
    const p = r.at === null ? undefined : points.get(dayOf(r.at))
    if (p) p.reviews++
  }

  const active = users.filter((u) => u.streak >= MIN_VISIBLE)
  return {
    totals: {
      users: users.length,
      visited: windows(accounts.map((a) => a.lastVisit)),
      registered: windows(accounts.map((a) => a.createdAt)),
      activeStreaks: active.length,
      streakSum: active.reduce((sum, u) => sum + u.streak, 0),
      longestStreak: users.reduce((max, u) => Math.max(max, u.best), 0),
      reviews: live.length,
      reviewsToday: series.at(-1)!.reviews,
    },
    series,
    users,
    chesscom: byUsername(live, new Map(accounts.map((a) => [a.uid, a.email]))),
  }
}

export const usersBetween = (users: AdminUser[], by: 'createdAt' | 'lastVisit', from: Day, to: Day) =>
  users.filter((u) => {
    const at = u[by]
    if (at === null) return false
    const day = dayOf(at)
    return day >= from && day <= to
  })

export function queryUsers(users: AdminUser[], { search, sort, dir, page, size }: UserQuery) {
  const needle = search.trim().toLowerCase()
  const found = users.filter((u) => u.email.toLowerCase().includes(needle))
  const sign = dir === 'asc' ? 1 : -1
  found.sort((a, b) => {
    const x = a[sort]
    const y = b[sort]
    if (x === null || y === null) return Number(x === null) - Number(y === null)
    return sign * (typeof x === 'string' ? x.localeCompare(String(y)) : x - Number(y))
  })
  const pages = Math.max(1, Math.ceil(found.length / size))
  const current = Math.min(Math.max(1, page), pages)
  return { rows: found.slice((current - 1) * size, current * size), total: found.length, page: current, pages }
}
