import { waitUntil } from '@vercel/functions'
import { auth } from '../server/firebase-admin.ts'
import { recordLogin, takeMailQuota } from '../server/auth-mail-store.ts'
import { accountOf, json } from '../server/http.ts'
import { deviceMail, welcomeMail } from '../server/mail-templates.ts'
import { canSendMail, sendMail, siteOrigin } from '../server/mail.ts'
import { deviceLabel, isDeviceId } from '../shared/auth-mail/rules.ts'
import type { MailLang } from '../shared/auth-mail/types.ts'

function placeOf(headers: Headers, lang: MailLang): string {
  const city = headers.get('x-vercel-ip-city')
  const country = headers.get('x-vercel-ip-country')
  try {
    const name = country ? new Intl.DisplayNames([lang], { type: 'region' }).of(country) : ''
    return [city && decodeURIComponent(city), name].filter(Boolean).join(', ')
  } catch {
    return ''
  }
}

const timeNow = () => `${new Date(Date.now() + 5 * 3600_000).toISOString().slice(0, 16).replace('T', ' ')} (UTC+5)`

export async function POST(request: Request): Promise<Response> {
  const account = await accountOf(request, true)
  if (!account) return json({ error: 'unauthorized' }, 401)
  const body = (await request.json().catch(() => null)) as { device?: unknown; lang?: unknown } | null
  const device = body?.device
  if (!isDeviceId(device)) return json({ error: 'bad-request' }, 400)
  if (!account.email) return json({ notice: null })
  if (!canSendMail()) return json({ error: 'unavailable' }, 503)
  const lang: MailLang = body?.lang === 'en' || body?.lang === 'ru' ? body.lang : 'uz'
  const user = await auth.getUser(account.uid)
  const token = await auth.verifyIdToken(request.headers.get('authorization')!.slice('Bearer '.length))
  const createdAt = Date.parse(user.metadata.creationTime)
  const notice = await recordLogin(account.uid, device, createdAt, token.auth_time * 1000)
  if (notice && (await takeMailQuota(['account', account.uid], ['allLogins', 'all']))) {
    const google = user.providerData.some((p) => p.providerId === 'google.com')
    const password = user.providerData.some((p) => p.providerId === 'password')
    const provider = google && password ? token.firebase.sign_in_provider : null
    const mail =
      notice === 'welcome'
        ? welcomeMail(lang, siteOrigin(), (user.displayName ?? '').trim().slice(0, 40))
        : deviceMail(lang, siteOrigin(), {
            email: account.email,
            device: deviceLabel(request.headers.get('user-agent') ?? ''),
            place: placeOf(request.headers, lang),
            time: timeNow(),
            google: provider ? provider === 'google.com' : google,
          })
    waitUntil(sendMail(account.email, mail).catch((e: unknown) => console.error('login mail', e)))
  }
  return json({ notice })
}
