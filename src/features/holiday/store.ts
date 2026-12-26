import { useSyncExternalStore } from 'react'

const KEY = 'etyud:holiday'

const read = () => {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

let closed = read()
const listeners = new Set<() => void>()

function save(next: string | null) {
  closed = next
  try {
    if (next === null) localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, next)
  } catch {}
  listeners.forEach((l) => l())
}

export const closeNote = (id: string) => save(id)
export const openNote = () => save(null)

export const useClosedNote = () =>
  useSyncExternalStore(
    (l) => (listeners.add(l), () => void listeners.delete(l)),
    () => closed,
  )
