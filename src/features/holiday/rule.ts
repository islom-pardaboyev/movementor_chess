import type { Holiday } from './types.ts'

const DECEMBER = 11
const JANUARY = 0
const LAST_DAY = 15

export function holidayFor(now = new Date()): Holiday | null {
  const year = now.getFullYear()
  if (now.getMonth() === DECEMBER) return { kind: 'soon', id: `${year + 1}:soon` }
  if (now.getMonth() === JANUARY && now.getDate() <= LAST_DAY) return { kind: 'here', id: `${year}:here` }
  return null
}
