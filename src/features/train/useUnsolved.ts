import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { loadPuzzles, puzzlesKey } from './loadPuzzles.ts'
import { loadSolved } from './progress.ts'

let cache: { key: string; ids: Promise<string[]> } | null = null
function allIds(): Promise<string[]> {
  const key = puzzlesKey()
  if (cache?.key === key) return cache.ids
  const ids = loadPuzzles()
    .then((puzzles) => puzzles.map((p) => p.id))
    .catch(() => {
      cache = null
      return []
    })
  cache = { key, ids }
  return ids
}

export function useUnsolved(enabled: boolean): number | null {
  const { pathname } = useLocation()
  const [count, setCount] = useState<number | null>(null)
  useEffect(() => {
    if (!enabled) return
    let live = true
    void allIds().then((list) => {
      if (!live) return
      const solved = loadSolved()
      setCount(list.filter((id) => !solved.has(id)).length)
    })
    return () => {
      live = false
    }
  }, [enabled, pathname])
  return enabled ? count : 0
}
