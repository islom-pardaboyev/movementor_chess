import { useContext, useLayoutEffect, useRef } from 'react'
import { calm } from '../../../motion/motion.ts'
import { LiveCard } from './live.ts'

const COUNT_MS = 1100
const STEP_MS = 420
const easeOut = (p: number) => 1 - (1 - p) ** 3

export function useCount(n: number, show: (v: number) => string, always = false) {
  const ref = useRef<HTMLElement>(null)
  const live = useContext(LiveCard) || always
  const format = useRef(show)
  const shown = useRef(0)
  useLayoutEffect(() => {
    format.current = show
  })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || !live || calm()) return
    const from = always ? shown.current : 0
    const length = always ? STEP_MS : COUNT_MS
    const began = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - began) / length))
      shown.current = Math.round(from + (n - from) * easeOut(p))
      el.textContent = format.current(shown.current)
      if (p < 1) frame = requestAnimationFrame(tick)
    }
    tick(began)
    return () => {
      cancelAnimationFrame(frame)
      el.textContent = format.current(n)
    }
  }, [n, live, always])
  return ref
}
