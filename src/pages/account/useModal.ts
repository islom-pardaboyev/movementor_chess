import { useEffect, useRef } from 'react'
import { growFromPress } from '../../motion/motion.ts'

export function useModal() {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    const opener = document.activeElement as HTMLElement | null
    d?.showModal()
    if (d) growFromPress(d)
    return () => {
      d?.close()
      opener?.focus()
    }
  }, [])
  return ref
}
