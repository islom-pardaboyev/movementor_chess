import { useEffect } from 'react'
import type { Branch } from './types.ts'

export function useReviewKeys(
  max: number,
  branch: Branch | null,
  step: (d: 1 | -1) => void,
  go: (n: number) => void,
  letters: Record<string, (() => void) | undefined> = {},
) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (
        el.tagName === 'INPUT' ||
        el.tagName === 'TEXTAREA' ||
        el.tagName === 'SELECT' ||
        (el instanceof Element && el.closest('dialog')) ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      )
        return
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') step(-1)
      else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') step(1)
      else if (e.key === 'Home') go(0)
      else if (e.key === 'End') go(max)
      else if (e.key === 'Escape' && branch) go(branch.from)
      else if (letters[e.key.toLowerCase()]) letters[e.key.toLowerCase()]?.()
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [max, step, go, branch, letters])
}
