import { useCallback, useEffect, useState } from 'react'
import type { Drill, DrillAction, DrillError } from '../../../shared/drills/types.ts'
import { useAuth } from '../../lib/auth-context.tsx'
import { publishedDrills } from '../drills/published.ts'
import { call } from './call.ts'
import { patch, removal, type Change } from './optimistic.ts'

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

  const { drills: current } = state
  const act = useCallback<DrillListState['act']>(
    async (action) => {
      if (!user) return 'failed'
      const change =
        action.action === 'remove'
          ? removal(current, action.id)
          : action.action === 'hide'
            ? patch(current, action.id, 'hidden', action.hidden)
            : null
      const edit = (f: Change<Drill>['apply']) => setState((s) => ({ ...s, drills: f(s.drills) }))
      if (change) edit(change.apply)
      const fail = (error: DrillError | 'failed') => {
        if (change) edit(change.undo)
        return error
      }
      try {
        const res = await call(user, '/api/admin-drills', 'POST', action)
        const body = (await res.json()) as { drills?: Drill[]; error?: DrillError }
        if (!res.ok || !body.drills) return fail(body.error ?? 'failed')
        publishedDrills.clear()
        if (!change) setState({ status: 'ready', drills: body.drills })
        return null
      } catch {
        return fail('failed')
      }
    },
    [user, current],
  )

  return { ...state, reload, act }
}
