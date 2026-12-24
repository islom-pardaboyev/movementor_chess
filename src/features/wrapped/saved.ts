import type { Hunted } from './hunt.ts'
import type { YearGame } from './types.ts'

const KEY = 'etyud:wrapped'
const VERSION = 1

interface Saved extends Hunted {
  v: number
  year: number
  user: string
  lastId: string
}

export function readHunt(user: string, year: number, games: YearGame[]): Hunted {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Saved | null
    const same = s?.v === VERSION && s.year === year && s.user === user.toLowerCase()
    if (same && games[s.checked - 1]?.id === s.lastId) return { checked: s.checked, best: s.best }
  } catch {}
  return { checked: 0, best: null }
}

export function saveHunt(user: string, year: number, games: YearGame[], { checked, best }: Hunted) {
  const lastId = games[checked - 1]?.id
  if (!lastId) return
  const value: Saved = { v: VERSION, year, user: user.toLowerCase(), checked, best, lastId }
  try {
    localStorage.setItem(KEY, JSON.stringify(value))
  } catch {}
}
