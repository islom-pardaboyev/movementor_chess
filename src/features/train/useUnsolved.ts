import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { analysesRev, analyzedGames } from '../../lib/db.ts'
import { loadComplete } from '../../lib/game.ts'
import { OWNER } from '../../lib/sync.ts'
import { loadSolved } from './progress.ts'
import { buildPuzzles } from './puzzles.ts'

let cache: { key: string; ids: Promise<string[]> } | null = null
function allIds(): Promise<string[]> {
  const key = `${analysesRev}:${localStorage.getItem(OWNER)}`
  if (cache?.key === key) return cache.ids
  const ids = analyzedGames(20)
    .then(async (games) =>
      (
        await Promise.all(
          games.map(async (g) => {
            const evals = await loadComplete(g)
            return evals ? buildPuzzles(g, evals).map((p) => p.id) : []
          }),
        )
      ).flat(),
    )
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
