import { useEffect, useState } from 'react'
import { SYNCED_EVENT } from '../../lib/sync.ts'
import { loadSolvedDrills } from './progress.ts'

export function useSolvedDrills(): ReadonlySet<string> {
  const [solved, setSolved] = useState<ReadonlySet<string>>(loadSolvedDrills)
  useEffect(() => {
    const on = () => setSolved(loadSolvedDrills())
    window.addEventListener(SYNCED_EVENT, on)
    return () => window.removeEventListener(SYNCED_EVENT, on)
  }, [])
  return solved
}
