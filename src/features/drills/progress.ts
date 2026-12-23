import { parseIds } from '../../lib/id-set.ts'
import { pushSetting } from '../../lib/sync.ts'

const KEY = 'etyud:drills-solved'

export const loadSolvedDrills = (): Set<string> => new Set(parseIds(localStorage.getItem(KEY)))

export function markDrillSolved(id: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify([...loadSolvedDrills().add(id)]))
    pushSetting('drills')
  } catch {}
}
