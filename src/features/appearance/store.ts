import { useLayoutEffect, useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import { calm } from '../../motion/motion.ts'
import { APPEARANCE_KEY, PAGE_COLOR, parseAppearance, resolveAppearance, storeAppearance } from './rules.ts'
import type { Appearance, AppearanceChoice } from './types.ts'

const device = window.matchMedia('(prefers-color-scheme: dark)')

function read(): AppearanceChoice {
  try {
    const saved = localStorage.getItem(APPEARANCE_KEY)
    const choice = parseAppearance(saved, device.matches)
    if (saved !== null && choice === 'system') localStorage.removeItem(APPEARANCE_KEY)
    return choice
  } catch {
    return 'system'
  }
}

const resolve = (c: AppearanceChoice) => resolveAppearance(c, device.matches)
let choice = read()
let state = resolve(choice)
let pinned: Appearance | null = null
const listeners = new Set<() => void>()

function paint() {
  const appearance = pinned ?? state
  document.documentElement.dataset.theme = appearance
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', PAGE_COLOR[appearance])
}

function apply(next: AppearanceChoice) {
  choice = next
  state = resolve(next)
  paint()
  listeners.forEach((l) => l())
}

function spread(next: AppearanceChoice, { x, y }: { x: number; y: number }) {
  const root = document.documentElement
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  root.classList.add('theme-spread')
  const transition = document.startViewTransition(() => flushSync(() => apply(next)))
  transition.ready
    .then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 550, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' },
      )
    })
    .catch(() => {})
  void transition.finished.finally(() => root.classList.remove('theme-spread'))
}

export function setAppearance(next: AppearanceChoice, from?: { x: number; y: number }) {
  if (pinned) return
  try {
    localStorage.setItem(APPEARANCE_KEY, storeAppearance(next, device.matches))
  } catch {}
  if (from && resolve(next) !== state && typeof document.startViewTransition === 'function' && !calm())
    spread(next, from)
  else apply(next)
}

const subscribe = (l: () => void) => (listeners.add(l), () => void listeners.delete(l))
export const useAppearance = (): Appearance => useSyncExternalStore(subscribe, () => state)
export const useAppearanceChoice = () => useSyncExternalStore(subscribe, () => choice)

apply(choice)
device.addEventListener('change', () => apply(read()))
window.addEventListener('storage', (e) => {
  if (e.key === APPEARANCE_KEY || e.key === null) apply(read())
})

export function usePinnedAppearance(appearance: Appearance) {
  useLayoutEffect(() => {
    pinned = appearance
    paint()
    return () => {
      pinned = null
      paint()
    }
  }, [appearance])
}
