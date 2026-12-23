import { useLayoutEffect, useRef, type RefObject } from 'react'
import { calm } from '../../motion/motion.ts'

const EASE = 'cubic-bezier(0.3, 0.7, 0.2, 1)'

export function useReflow(root: RefObject<HTMLElement | null>, key: string) {
  const places = useRef(new Map<string, number>())
  const last = useRef(key)
  useLayoutEffect(() => {
    const move = last.current !== key && !calm()
    last.current = key
    const next = new Map<string, number>()
    root.current?.querySelectorAll<HTMLElement>('[data-flip]').forEach((el) => {
      const id = el.dataset.flip!
      const box = el.getBoundingClientRect()
      const parent = el.parentElement!
      const top = el.offsetParent === parent ? el.offsetTop : el.offsetTop - parent.offsetTop
      next.set(id, top)
      if (!move || box.top > window.innerHeight || box.bottom < 0) return
      const from = places.current.get(id)
      if (from === undefined) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: EASE })
      else if (from !== top)
        el.animate([{ translate: `0 ${from - top}px` }, { translate: '0 0' }], { duration: 320, easing: EASE })
    })
    places.current = next
  })
}
