import { waitUntil } from '@vercel/functions'
import { auth } from '../server/firebase-admin.ts'
import { recordLogin, takeMailQuota } from '../server/auth-mail-store.ts'
import { accountOf, json } from '../server/http.ts'
import { welcomeMail } from '../server/mail-templates.ts'
import { canSendMail, sendMail, siteOrigin } from '../server/mail.ts'
import type { MailLang } from '../shared/auth-mail/types.ts'

export async function POST(request: Request): Promise<Response> {
  const account = await accountOf(request, true)
  if (!account) return json({ error: 'unauthorized' }, 401)
  const body = (await request.json().catch(() => null)) as { lang?: unknown } | null
  if (!account.email) return json({ notice: null })
  if (!canSendMail()) return json({ error: 'unavailable' }, 503)
  const lang: MailLang = body?.lang === 'en' || body?.lang === 'ru' ? body.lang : 'uz'
  const user = await auth.getUser(account.uid)
  const notice = await recordLogin(account.uid, Date.parse(user.metadata.creationTime))
  if (notice && (await takeMailQuota(['allWelcomes', 'all']))) {
    const mail = welcomeMail(lang, siteOrigin(), (user.displayName ?? '').trim().slice(0, 40))
    waitUntil(sendMail(account.email, mail).catch((e: unknown) => console.error('welcome mail', e)))
  }
  return json({ notice })
}
