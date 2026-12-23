import { removeLoginsOf } from '../server/auth-mail-store.ts'
import { removeFeedbackOf } from '../server/feedback-store.ts'
import { accountOf, json, uidOf } from '../server/http.ts'
import { isOpenTo } from '../server/site-store.ts'
import { recordVisit, removeUser } from '../server/streak-store.ts'
import { isPlausibleDay } from '../shared/streak/rules.ts'

export async function POST(request: Request): Promise<Response> {
  const account = await accountOf(request, true)
  if (!account) return json({ error: 'unauthorized' }, 401)
  if (!(await isOpenTo(account))) return json({ error: 'maintenance' }, 503)
  const body = (await request.json().catch(() => null)) as { day?: unknown } | null
  const day = body?.day
  if (!isPlausibleDay(day)) return json({ error: 'bad-day' }, 400)
  return json(await recordVisit(account.uid, day))
}

export async function DELETE(request: Request): Promise<Response> {
  const uid = await uidOf(request)
  if (!uid) return json({ error: 'unauthorized' }, 401)
  await removeUser(uid)
  await removeFeedbackOf(uid)
  await removeLoginsOf(uid)
  return json({ ok: true })
}
