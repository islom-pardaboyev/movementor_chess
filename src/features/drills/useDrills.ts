import { useEffect, useState } from 'react'
import { publishedDrills } from './published.ts'
import type { DrillsState } from './types.ts'

export function useDrills(): DrillsState {
  const [state, setState] = useState<DrillsState>({ status: 'loading' })
  useEffect(() => {
    let live = true
    publishedDrills.get().then(
      (drills) => live && setState({ status: 'ready', drills }),
      () => live && setState({ status: 'error' }),
    )
    return () => {
      live = false
    }
  }, [])
  return state
}
