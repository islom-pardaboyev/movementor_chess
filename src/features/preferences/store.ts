import { useSyncExternalStore } from 'react'
import { pushSetting, SYNCED_EVENT } from '../../lib/sync.ts'
import { parsePrefs } from './rules.ts'
import type { AccountPrefs } from './types.ts'

const KEY = 'etyud:account-prefs'
const read = () => {
  try {
    return parsePrefs(localStorage.getItem(KEY))
  } catch {
    return parsePrefs(null)
  }
}

let state = read()
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

export const accountPrefs = () => state

export function setAccountPrefs(patch: Partial<AccountPrefs>) {
  state = { ...state, ...patch }
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
    pushSetting('account')
  } catch {}
  emit()
}

export const useAccountPrefs = () =>
  useSyncExternalStore(
    (l) => (listeners.add(l), () => void listeners.delete(l)),
    () => state,
  )

const reload = () => {
  state = read()
  emit()
}

if (typeof window !== 'undefined') {
  window.addEventListener(SYNCED_EVENT, reload)
  window.addEventListener('storage', (e) => {
    if (e.key === KEY || e.key === null) reload()
  })
}
