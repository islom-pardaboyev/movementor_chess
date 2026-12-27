import { useEffect, useState } from 'react'
import { candidates } from './candidates.ts'
import { lookup } from './lookup.ts'
import type { PlayerHit } from './types.ts'

const WAIT_MS = 350

export function useNameSearch(query: string | null) {
  const [found, setFound] = useState<{ query: string; hits: PlayerHit[]; done: boolean; failed?: boolean } | null>(null)

  useEffect(() => {
    const names = query === null ? [] : candidates(query)
    if (query === null || !names.length) return
    const stop = new AbortController()
    const run = async () => {
      const hits: PlayerHit[] = []
      try {
        for (const name of names) {
          const hit = await lookup(name, stop.signal)
          if (stop.signal.aborted) return
          if (!hit) continue
          hits.push(hit)
          setFound({ query, hits: [...hits], done: false })
        }
      } catch {
        if (!stop.signal.aborted) setFound({ query, hits, done: true, failed: true })
        return
      }
      setFound({ query, hits, done: true })
    }
    const timer = setTimeout(() => {
      void run()
    }, WAIT_MS)
    return () => {
      clearTimeout(timer)
      stop.abort()
    }
  }, [query])

  const fresh = found && found.query === query ? found : null
  const searching = query !== null && candidates(query).length > 0 && !fresh?.done
  const none = !!fresh?.done && !fresh.failed && !fresh.hits.length
  return { hits: fresh?.hits ?? [], searching, none }
}
