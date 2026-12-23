import { db } from './firebase-admin.ts'
import { isListed } from '../shared/site/rules.ts'
import { SESSION_MS, attempt, createSession, safeEqual, validSession, type Attempts } from './admin-session.ts'
import { accountOf, json } from './http.ts'
import { adminEmails } from './site-store.ts'

const COOKIE = 'etyud_admin'
const attemptsDoc = () => db.doc('site/adminLogin')

function config() {
  const { ADMIN_USER: user, ADMIN_PASSWORD: password, PASS_SECRET: secret } = process.env
  return user && password && secret && secret.length >= 16 ? { user, password, secret } : null
}

export async function adminAccount(request: Request) {
  const account = await accountOf(request, true)
  if (!account) return json({ error: 'unauthorized' }, 401)
  return isListed(account, adminEmails()) ? account : json({ error: 'forbidden' }, 403)
}

export function hasSession(request: Request, uid: string): boolean {
  const secret = config()?.secret
  const token = request.headers.get('cookie')?.match(new RegExp(`(?:^|; )${COOKIE}=([^;]+)`))?.[1]
  return !!secret && validSession(token, uid, Date.now(), secret)
}

export async function requireAdmin(request: Request): Promise<Response | null> {
  const account = await adminAccount(request)
  if (account instanceof Response) return account
  return hasSession(request, account.uid) ? null : json({ error: 'session' }, 401)
}

const cookie = (value: string, maxAge: number) =>
  `${COOKIE}=${value}; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`

export async function logIn(uid: string, login: string, password: string): Promise<Response> {
  const c = config()
  if (!c) return json({ error: 'not-configured' }, 500)
  const ok = [safeEqual(login, c.user), safeEqual(password, c.password)].every(Boolean)
  const result = await db.runTransaction(async (tx) => {
    const now = Date.now()
    const r = attempt((await tx.get(attemptsDoc())).data() as Attempts | undefined, ok, now)
    tx.set(attemptsDoc(), r.next)
    return r.result
  })
  if (result === 'locked') return json({ error: 'locked' }, 429)
  if (result === 'wrong') return json({ error: 'credentials' }, 401)
  const token = createSession(uid, Date.now() + SESSION_MS, c.secret)
  return json({ ok: true }, 200, { 'Set-Cookie': cookie(token, SESSION_MS / 1000) })
}

export const logOut = () => json({ ok: true }, 200, { 'Set-Cookie': cookie('', 0) })
