import { requireAdmin } from '../server/admin-auth.ts'
import { changeDrills, listDrills } from '../server/drill-store.ts'
import { json } from '../server/http.ts'
import { parseAction } from '../shared/drills/rules.ts'

export async function GET(request: Request): Promise<Response> {
  const denied = await requireAdmin(request)
  return denied ?? json({ drills: await listDrills() })
}

export async function POST(request: Request): Promise<Response> {
  const denied = await requireAdmin(request)
  if (denied) return denied
  const action = parseAction(await request.json().catch(() => null))
  if (!action) return json({ error: 'bad-request' }, 400)
  const result = await changeDrills(action)
  return Array.isArray(result) ? json({ drills: result }) : json({ error: result }, result === 'not-found' ? 404 : 409)
}
