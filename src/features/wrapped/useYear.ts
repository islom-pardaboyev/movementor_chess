import { useCallback, useEffect, useRef, useState } from 'react'
import { ChessComError, fetchArchives, fetchRawMonth } from '../../lib/chesscom.ts'
import { calm } from '../../motion/motion.ts'
import { findComebackOf } from './findComeback.ts'
import type { Comeback, YearGame } from './types.ts'
import { readGame } from './year.ts'

export type YearStatus = 'idle' | 'loading' | 'ready' | 'notfound' | 'empty' | 'network'

interface YearState {
  status: YearStatus
  user: string
  months: number[]
  games: YearGame[] | null
  comeback: Comeback | null
}

const MONTHS = 12
const HOP_MS = 430
const LAST_LOOK_MS = 700
const IDLE: YearState = { status: 'idle', user: '', months: [], games: null, comeback: null }

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, calm() ? 0 : ms))

export function useYear(year: number) {
  const [state, setState] = useState<YearState>(IDLE)
  const run = useRef(0)
  const kept = useRef<{ user: string; months: YearGame[][] }>({ user: '', months: [] })

  const load = useCallback(
    async (user: string) => {
      const token = ++run.current
      const live = () => token === run.current
      if (kept.current.user !== user.toLowerCase()) kept.current = { user: user.toLowerCase(), months: [] }
      const { months } = kept.current
      const counts = () => months.map((m) => m.length)
      setState({ ...IDLE, status: 'loading', user, months: counts() })
      try {
        const archives = await fetchArchives(user)
        for (let m = months.length; m < MONTHS; m++) {
          const url = archives.find((a) => a.endsWith(`/${year}/${String(m + 1).padStart(2, '0')}`))
          const [raw] = await Promise.all([url ? fetchRawMonth(url) : [], wait(HOP_MS)])
          if (!live()) return
          months.push(raw.map((g) => readGame(g, user, m)).filter((g) => g !== null))
          setState({ ...IDLE, status: 'loading', user, months: counts() })
        }
        const games = months.flat().sort((a, b) => a.end - b.end)
        const [comeback] = await Promise.all([findComebackOf(games), wait(LAST_LOOK_MS)])
        if (!live()) return
        kept.current = { user: '', months: [] }
        setState({ status: games.length ? 'ready' : 'empty', user, months: counts(), games, comeback })
      } catch (e) {
        if (!live()) return
        const missing = e instanceof ChessComError && e.kind === 'notFound'
        setState({ ...IDLE, status: missing ? 'notfound' : 'network', user, months: counts() })
      }
    },
    [year],
  )

  const reset = useCallback(() => {
    run.current++
    setState(IDLE)
  }, [])

  useEffect(
    () => () => {
      run.current++
    },
    [],
  )

  return { ...state, load, reset }
}
