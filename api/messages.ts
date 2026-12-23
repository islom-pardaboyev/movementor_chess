import { markThreadRead, myBrief, myThreads, replyAsUser } from '../server/feedback-store.ts'
import { accountOf, json } from '../server/http.ts'
import { isOpenTo } from '../server/site-store.ts'
import { parseReply } from '../shared/feedback/rules.ts'
import type { FeedbackError } from '../shared/feedback/types.ts'

const STATUS: Partial<Record<FeedbackError, number>> = { 'not-found': 404, full: 409, limit: 429 }

export async function GET(request: Request): Promise<Response> {
  const account = await accountOf(request)
  if (!account) return json({ error: 'unauthorized' }, 401)
  const brief = new URL(request.url).searchParams.get('brief') === '1'
  return json(brief ? await myBrief(account.uid) : await myThreads(account.uid))
}

export async function POST(request: Request): Promise<Response> {
  const account = await accountOf(request, true)
  if (!account) return json({ error: 'unauthorized' }, 401)
  if (!(await isOpenTo(account))) return json({ error: 'maintenance' }, 503)
  const body = (await request.json().catch(() => null)) as { action?: unknown; id?: unknown } | null
  if (body?.action === 'read' && typeof body.id === 'string' && body.id && !body.id.includes('/'))
    return (await markThreadRead(account.uid, body.id)) ? json({ ok: true }) : json({ error: 'not-found' }, 404)
  const reply = body?.action === 'reply' ? parseReply(body) : null
  if (!reply) return json({ error: 'bad-request' }, 400)
  const result = await replyAsUser(account.uid, reply.id, reply.text)
  return typeof result === 'string' ? json({ error: result }, STATUS[result] ?? 500) : json({ thread: result })
}
