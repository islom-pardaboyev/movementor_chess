import type { User } from 'firebase/auth'
import { pushSetting } from './sync.ts'

const KEY = 'etyud:intro'
const DAY = 24 * 3600 * 1000

export function needsIntro(user: User): boolean {
  const created = Date.parse(user.metadata.creationTime ?? '')
  return Date.now() - created < DAY && localStorage.getItem(KEY) !== user.uid
}

export function finishIntro(user: User | null) {
  if (!user) return
  localStorage.setItem(KEY, user.uid)
  pushSetting('intro')
}
