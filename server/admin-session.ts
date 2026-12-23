import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

export const SESSION_MS = 12 * 3600 * 1000
export const MAX_FAILS = 5
export const LOCK_MS = 15 * 60 * 1000

export interface Attempts {
  fails: number
  lockedUntil: number
}

const hash = (s: string) => createHash('sha256').update(s).digest()
export const safeEqual = (a: string, b: string) => timingSafeEqual(hash(a), hash(b))

const sign = (data: string, secret: string) => createHmac('sha256', secret).update(data).digest('base64url')

export const createSession = (uid: string, expires: number, secret: string) =>
  `${expires}.${sign(`${uid}.${expires}`, secret)}`

export function validSession(token: string | undefined, uid: string, now: number, secret: string): boolean {
  const [expires, mac] = token?.split('.') ?? []
  if (!expires || !mac || !(Number(expires) > now)) return false
  return safeEqual(mac, sign(`${uid}.${expires}`, secret))
}

export function attempt(prev: Attempts | undefined, ok: boolean, now: number) {
  const state = prev ?? { fails: 0, lockedUntil: 0 }
  if (state.lockedUntil > now) return { result: 'locked' as const, next: state }
  if (ok) return { result: 'ok' as const, next: { fails: 0, lockedUntil: 0 } }
  const fails = state.fails + 1
  const next = fails >= MAX_FAILS ? { fails: 0, lockedUntil: now + LOCK_MS } : { fails, lockedUntil: 0 }
  return { result: 'wrong' as const, next }
}
