import { useEffect, useState } from 'react'
import type { Drill } from '../../../shared/drills/types.ts'
import type { DrillsState } from './types.ts'

export function useDrills(): DrillsState {
  const [state, setState] = useState<DrillsState>({ status: 'loading' })
  useEffect(() => {
    let live = true
    void (async () => {
      try {
        const res = await fetch('/api/drills')
        if (!res.ok) throw new Error(String(res.status))
        const { drills } = (await res.json()) as { drills: Drill[] }
        if (live) setState({ status: 'ready', drills })
      } catch {
        if (live) setState({ status: 'error' })
      }
    })()
    return () => {
      live = false
    }
  }, [])
  return state
}
