import { addFeedback } from '../server/feedback-store.ts'
import { accountOf, json } from '../server/http.ts'
import { isOpenTo } from '../server/site-store.ts'
import { parseFeedback } from '../shared/feedback/rules.ts'

export async function POST(request: Request): Promise<Response> {
  const account = await accountOf(request, true)
  if (!account) return json({ error: 'unauthorized' }, 401)
  if (!(await isOpenTo(account))) return json({ error: 'maintenance' }, 503)
  const req = parseFeedback(await request.json().catch(() => null))
  if (!req) return json({ error: 'bad-request' }, 400)
  return (await addFeedback(account, req)) ? json({ ok: true }) : json({ error: 'limit' }, 429)
}
