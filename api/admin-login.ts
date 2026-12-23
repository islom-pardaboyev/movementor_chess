import { adminAccount, hasSession, logIn, logOut } from '../server/admin-auth.ts'
import { json } from '../server/http.ts'

export async function GET(request: Request): Promise<Response> {
  const account = await adminAccount(request)
  if (account instanceof Response) return account
  return json({ session: hasSession(request, account.uid) })
}

export async function POST(request: Request): Promise<Response> {
  const account = await adminAccount(request)
  if (account instanceof Response) return account
  const body = (await request.json().catch(() => null)) as { login?: unknown; password?: unknown } | null
  if (typeof body?.login !== 'string' || typeof body.password !== 'string') return json({ error: 'bad-request' }, 400)
  return logIn(account.uid, body.login.trim(), body.password)
}

export async function DELETE(request: Request): Promise<Response> {
  const account = await adminAccount(request)
  return account instanceof Response ? account : logOut()
}
