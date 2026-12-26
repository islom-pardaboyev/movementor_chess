import type { Drill } from '../../../shared/drills/types.ts'
import { remember } from '../../lib/remember.ts'

export const publishedDrills = remember(60_000, async () => {
  const res = await fetch('/api/drills')
  if (!res.ok) throw new Error(String(res.status))
  return ((await res.json()) as { drills: Drill[] }).drills
})
