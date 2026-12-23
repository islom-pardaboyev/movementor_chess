import { useEffect, useState } from 'react'
import type { GameInfo } from '../../analysis/types.ts'
import { loadComplete } from '../../lib/game.ts'
import { moveList } from '../../lib/pgn.ts'
import { mySide, type RowStatus } from './stats.ts'

export function useStatuses(games: GameInfo[], me: string): Record<string, RowStatus> {
  const [map, setMap] = useState<Record<string, RowStatus>>({})
  useEffect(() => {
    let live = true
    void Promise.all(
      games.map(async (g) => {
        const c = mySide(g, me)
        const evals = await loadComplete(g)
        let acc = (c === 'w' ? g.accW : g.accB) ?? null
        let bl: number | null = null
        let mi: number | null = null
        const lib = evals ? await import('../../analysis/classify.ts').catch(() => null) : null
        if (evals && lib) {
          const { classify, summarize } = lib
          const p = moveList(g.pgn)
          const s = summarize(classify(p.moves, p.fens, evals))
          acc = s.accuracy[c]
          bl = s.counts[c].blunder
          mi = s.counts[c].mistake
        }
        return [g.id, { acc, reviewed: !!evals, bl, mi }] as const
      }),
    ).then((list) => {
      if (live) setMap(Object.fromEntries(list))
    })
    return () => {
      live = false
    }
  }, [games, me])
  return map
}
