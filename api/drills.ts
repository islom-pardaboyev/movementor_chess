import { listDrills } from '../server/drill-store.ts'
import { json } from '../server/http.ts'
import type { Drill } from '../shared/drills/types.ts'

const TTL = 30_000
let cached: { at: number; drills: Promise<Drill[]> } | null = null

function published(): Promise<Drill[]> {
  if (cached && Date.now() - cached.at < TTL) return cached.drills
  const drills = listDrills().then((list) => list.filter((d) => !d.hidden))
  cached = { at: Date.now(), drills }
  drills.catch(() => (cached = null))
  return drills
}

export async function GET(): Promise<Response> {
  const drills = await published()
  return json({ drills }, 200, { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=600' })
}
