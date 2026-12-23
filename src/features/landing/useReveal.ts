import { useEffect, type RefObject } from 'react'
import { calm } from '../../motion/motion.ts'

export function useReveal(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current
    if (!el || calm() || typeof IntersectionObserver === 'undefined') return
    el.setAttribute('data-anim', '')
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          e.target.setAttribute('data-in', '')
          io.unobserve(e.target)
        }),
      { threshold: 0.15 },
    )
    el.querySelectorAll('.rv').forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [root])
}
