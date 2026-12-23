import { parseIds } from '../../lib/id-set.ts'
import { pushSetting } from '../../lib/sync.ts'

const KEY = 'etyud:practice-solved'

export const loadSolved = (): Set<string> => new Set(parseIds(localStorage.getItem(KEY)))

export function saveSolved(ids: ReadonlySet<string>) {
  try {
    localStorage.setItem(KEY, JSON.stringify([...ids]))
    pushSetting('practice')
  } catch {}
}
