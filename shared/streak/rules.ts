import type { Day, StreakDoc, StreakResult } from './types.ts'

const DAY_MS = 24 * 3600 * 1000
export const MIN_VISIBLE = 2

const parse = (day: Day) => Date.parse(`${day}T00:00:00Z`)
export const addDays = (day: Day, n: number): Day => new Date(parse(day) + n * DAY_MS).toISOString().slice(0, 10)
export const diffDays = (from: Day, to: Day) => Math.round((parse(to) - parse(from)) / DAY_MS)

export function localDay(now = new Date()): Day {
  const two = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`
}

export function isPlausibleDay(day: unknown, now = new Date()): day is Day {
  if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return false
  if (Number.isNaN(parse(day)) || addDays(day, 0) !== day) return false
  return Math.abs(diffDays(now.toISOString().slice(0, 10), day)) <= 1
}

export function visit(prev: StreakDoc | undefined, day: Day): { doc: StreakDoc; result: StreakResult } {
  const gap = prev ? diffDays(prev.lastDay, day) : null
  if (prev && gap !== null && gap <= 0)
    return { doc: prev, result: { streak: prev.streak, best: prev.best, incremented: false } }
  const incremented = gap === 1
  const streak = incremented ? prev!.streak + 1 : 1
  const best = Math.max(streak, prev?.best ?? 0)
  const streakUntil = streak >= MIN_VISIBLE ? addDays(day, 1) : ''
  return { doc: { streak, best, lastDay: day, streakUntil }, result: { streak, best, incremented } }
}
