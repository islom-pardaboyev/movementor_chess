import { waitUntil } from '@vercel/functions'
import { auth } from '../server/firebase-admin.ts'
import { issueCode, consumeCode, takeMailQuota } from '../server/auth-mail-store.ts'
import { json } from '../server/http.ts'
import { codeMail } from '../server/mail-templates.ts'
import { canSendMail, sendMail, siteOrigin } from '../server/mail.ts'
import { MIN_PASSWORD, parseReset } from '../shared/auth-mail/rules.ts'
import type { MailLang } from '../shared/auth-mail/types.ts'

async function deliver(email: string, code: string, lang: MailLang) {
  const user = await auth.getUserByEmail(email).catch(() => null)
  if (!user || user.disabled || !(await takeMailQuota(['allCodes', 'all']))) return
  await sendMail(email, codeMail(lang, siteOrigin(), code))
}

export async function POST(request: Request): Promise<Response> {
  const req = parseReset(await request.json().catch(() => null))
  if (!req) return json({ error: 'bad-request' }, 400)

  if (req.action === 'code') {
    if (!canSendMail() || !process.env.PASS_SECRET) return json({ error: 'unavailable' }, 503)
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
    const code = await issueCode(req.email, ip)
    if (!code) return json({ error: 'limit' }, 429)
    waitUntil(deliver(req.email, code, req.lang).catch((e: unknown) => console.error('reset mail', e)))
    return json({ ok: true })
  }

  if (req.password.length < MIN_PASSWORD) return json({ error: 'weak-password' }, 400)
  if (!(await consumeCode(req.email, req.code))) return json({ error: 'bad-code' }, 400)
  const user = await auth.getUserByEmail(req.email).catch(() => null)
  if (!user || user.disabled) return json({ error: 'bad-code' }, 400)
  await auth.updateUser(user.uid, { password: req.password, emailVerified: true })
  await auth.revokeRefreshTokens(user.uid)
  return json({ ok: true })
}
