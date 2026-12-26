import { useLayoutEffect, useSyncExternalStore } from 'react'
import type { SideChoice } from './types.ts'

const SIDE_KEY = 'etyud:side'
const narrow = window.matchMedia('(max-width: 1279px)')

const read = (): SideChoice => {
  try {
    const saved = localStorage.getItem(SIDE_KEY)
    return saved === 'mini' || saved === 'full' ? saved : null
  } catch {
    return null
  }
}

let choice = read()
let moved: ReturnType<typeof setTimeout> | undefined
const listeners = new Set<() => void>()
const isMini = () => (choice ? choice === 'mini' : narrow.matches)

export function toggleSide() {
  choice = isMini() ? 'full' : 'mini'
  try {
    localStorage.setItem(SIDE_KEY, choice)
  } catch {}
  const root = document.documentElement
  root.dataset.sideMoved = ''
  clearTimeout(moved)
  moved = setTimeout(() => delete root.dataset.sideMoved, 500)
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  narrow.addEventListener('change', listener)
  return () => {
    listeners.delete(listener)
    narrow.removeEventListener('change', listener)
  }
}

export function useSideMini() {
  const mini = useSyncExternalStore(subscribe, isMini)
  useLayoutEffect(() => {
    document.documentElement.dataset.side = mini ? 'mini' : 'full'
  }, [mini])
  return mini
}
