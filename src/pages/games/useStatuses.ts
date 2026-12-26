import { useEffect, useState } from 'react'
import type { GameInfo, MoveRow } from '../../analysis/types.ts'
import { winsOf } from '../../analysis/winpct.ts'
import { loadCompleteAll } from '../../lib/game.ts'
import { moveList } from '../../lib/pgn.ts'
import { mySide, type RowStatus } from './stats.ts'

export function useStatuses(games: GameInfo[], me: string): Record<string, RowStatus> {
  const [map, setMap] = useState<Record<string, RowStatus>>({})
  useEffect(() => {
    let live = true
    const statuses = async () => {
      const all = await loadCompleteAll(games)
      return Promise.all(
        games.map(async (g, i) => {
          const c = mySide(g, me)
          const evals = all[i]
          let acc = (c === 'w' ? g.accW : g.accB) ?? null
          let bl: number | null = null
          let mi: number | null = null
          let wins: number[] | undefined
          let rows: MoveRow[] | undefined
          const lib = evals ? await import('../../analysis/classify.ts').catch(() => null) : null
          if (evals && lib) {
            const { classify, summarize } = lib
            const p = moveList(g.pgn)
            const moves = classify(p.moves, p.fens, evals)
            const s = summarize(moves)
            wins = winsOf(evals, p.fens.length)
            rows = moves.filter((r) => r.color === c)
            acc = s.accuracy[c]
            bl = s.counts[c].blunder
            mi = s.counts[c].mistake
          }
          return [g.id, { acc, reviewed: !!evals, bl, mi, wins, rows }] as const
        }),
      )
    }
    void statuses().then((list) => {
      if (live) setMap(Object.fromEntries(list))
    })
    return () => {
      live = false
    }
  }, [games, me])
  return map
}
