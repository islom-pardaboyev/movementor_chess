import { requireAdmin } from '../server/admin-auth.ts'
import { listFeedback, removeFeedback, replyAsAdmin, setFeedbackStatus } from '../server/feedback-store.ts'
import { json } from '../server/http.ts'
import { parseReply } from '../shared/feedback/rules.ts'
import type { FeedbackAction } from '../shared/feedback/types.ts'

function parseAction(body: unknown): FeedbackAction | null {
  const b = body as Record<string, unknown> | null
  if (b?.action === 'reply') {
    const reply = parseReply(b)
    return reply && { action: 'reply', ...reply }
  }
  if (typeof b?.id !== 'string' || !b.id || b.id.includes('/')) return null
  if (b.action === 'remove') return { action: 'remove', id: b.id }
  if (b.action === 'status' && (b.status === 'new' || b.status === 'seen'))
    return { action: 'status', id: b.id, status: b.status }
  return null
}

export async function GET(request: Request): Promise<Response> {
  const denied = await requireAdmin(request)
  return denied ?? json(await listFeedback())
}

export async function POST(request: Request): Promise<Response> {
  const denied = await requireAdmin(request)
  if (denied) return denied
  const action = parseAction(await request.json().catch(() => null))
  if (!action) return json({ error: 'bad-request' }, 400)
  if (action.action === 'reply') {
    const result = await replyAsAdmin(action.id, action.text)
    return typeof result === 'string'
      ? json({ error: result }, result === 'not-found' ? 404 : 409)
      : json({ item: result })
  }
  if (action.action === 'remove') await removeFeedback(action.id)
  else if (!(await setFeedbackStatus(action.id, action.status))) return json({ error: 'not-found' }, 404)
  return json({ ok: true })
}
