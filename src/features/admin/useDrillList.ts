import { useCallback, useEffect, useState } from 'react'
import type { Drill, DrillAction, DrillError } from '../../../shared/drills/types.ts'
import { useAuth } from '../../lib/auth-context.tsx'
import { call } from './call.ts'

export interface DrillListState {
  status: 'loading' | 'ready' | 'error'
  drills: Drill[]
  reload: () => void
  act: (action: DrillAction) => Promise<DrillError | 'failed' | null>
}

export function useDrillList(version = 0): DrillListState {
  const { user } = useAuth()
  const [state, setState] = useState<Pick<DrillListState, 'status' | 'drills'>>({ status: 'loading', drills: [] })
  const [round, setRound] = useState(0)

  useEffect(() => {
    if (!user) return
    let live = true
    void (async () => {
      try {
        const res = await call(user, '/api/admin-drills')
        if (!res.ok) throw new Error(String(res.status))
        const { drills } = (await res.json()) as { drills: Drill[] }
        if (live) setState({ status: 'ready', drills })
      } catch {
        if (live) setState((s) => ({ ...s, status: 'error' }))
      }
    })()
    return () => {
      live = false
    }
  }, [user, round, version])

  const reload = useCallback(() => {
    setState((s) => ({ ...s, status: 'loading' }))
    setRound((n) => n + 1)
  }, [])

  const act = useCallback<DrillListState['act']>(
    async (action) => {
      if (!user) return 'failed'
      try {
        const res = await call(user, '/api/admin-drills', 'POST', action)
        const body = (await res.json()) as { drills?: Drill[]; error?: DrillError }
        if (!res.ok || !body.drills) return body.error ?? 'failed'
        setState({ status: 'ready', drills: body.drills })
        return null
      } catch {
        return 'failed'
      }
    },
    [user],
  )

  return { ...state, reload, act }
}
