import { auth } from './firebase-admin.ts'
import type { Account } from '../shared/site/types.ts'

export const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } })

export async function accountOf(request: Request, strict = false): Promise<(Account & { uid: string }) | null> {
  const token = request.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1]
  if (!token) return null
  try {
    const t = await auth.verifyIdToken(token, strict)
    return { uid: t.uid, email: t.email ?? '', verified: t.email_verified === true }
  } catch {
    return null
  }
}

export const uidOf = async (request: Request, strict = false) => (await accountOf(request, strict))?.uid ?? null
