import { readRawData } from '../server/admin-store.ts'
import { countNewFeedback } from '../server/feedback-store.ts'
import { requireAdmin } from '../server/admin-auth.ts'
import { json } from '../server/http.ts'
import { applyAction, readAccess } from '../server/site-store.ts'
import { buildOverview } from '../shared/admin/rules.ts'
import { MAX_MESSAGE } from '../shared/site/rules.ts'
import type { AdminAction } from '../shared/admin/types.ts'

function parseAction(body: unknown): AdminAction | null {
  const b = body as Record<string, unknown> | null
  if (b?.action === 'maintenance') {
    const { on, until } = b
    const message = typeof b.message === 'string' ? b.message.trim().slice(0, MAX_MESSAGE) : ''
    const valid = typeof on === 'boolean' && (until === null || Number.isFinite(until))
    return valid ? { action: 'maintenance', on, until: until as number | null, message } : null
  }
  if ((b?.action === 'allow' || b?.action === 'disallow') && typeof b.email === 'string')
    return { action: b.action, email: b.email }
  return null
}

export async function GET(request: Request): Promise<Response> {
  const denied = await requireAdmin(request)
  if (denied) return denied
  const [raw, access, feedbackNew] = await Promise.all([readRawData(), readAccess(), countNewFeedback()])
  return json({ ...buildOverview(raw), ...access, feedbackNew })
}

export async function POST(request: Request): Promise<Response> {
  const denied = await requireAdmin(request)
  if (denied) return denied
  const action = parseAction(await request.json().catch(() => null))
  if (!action) return json({ error: 'bad-request' }, 400)
  const result = await applyAction(action)
  return typeof result === 'string' ? json({ error: result }, 400) : json(result)
}
