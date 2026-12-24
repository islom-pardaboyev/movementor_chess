import { useEffect, useState } from 'react'
import { hunt, type Hunted } from './hunt.ts'
import { readHunt, saveHunt } from './saved.ts'
import type { Brilliant, YearGame } from './types.ts'

const SAVE_EVERY = 25

const settled = ({ best }: Hunted): Brilliant => (best ? { status: 'ready', move: best } : { status: 'none' })

export function useBrilliant(games: YearGame[] | null, user: string, year: number): Brilliant {
  const [state, setState] = useState<{ games: YearGame[]; value: Brilliant } | null>(null)

  useEffect(() => {
    if (!games?.length) return
    const put = (value: Brilliant) => setState({ games, value })
    const from = readHunt(user, year, games)
    if (from.checked === games.length) return put(settled(from))
    let saved = from.checked
    return hunt(games, from, {
      progress: (h) => {
        put({ status: 'searching', checked: h.checked, total: games.length })
        if (h.checked - saved < SAVE_EVERY) return
        saved = h.checked
        saveHunt(user, year, games, h)
      },
      done: (h) => {
        saveHunt(user, year, games, h)
        put(settled(h))
      },
      fail: () => put({ status: 'failed' }),
    })
  }, [games, user, year])

  return state && state.games === games ? state.value : { status: 'searching', checked: 0, total: games?.length ?? 0 }
}
