import type { CodeDoc, LoginNotice, MailLang, Quota, ResetRequest } from './types.ts'

export const CODE_TTL_MS = 10 * 60_000
export const MAX_ATTEMPTS = 5
export const MIN_PASSWORD = 8
const NEW_ACCOUNT_MS = 15 * 60_000

export const LIMITS = {
  email: { perDay: 5, gapMs: 60_000 },
  ip: { perDay: 20, gapMs: 0 },
  allCodes: { perDay: 60, gapMs: 0 },
  allWelcomes: { perDay: 30, gapMs: 0 },
} as const

const EMAIL = /^[^\s@<>"]{1,64}@[^\s@<>"]+\.[^\s@<>"]{2,}$/
const langOf = (v: unknown): MailLang => (v === 'en' || v === 'ru' ? v : 'uz')

const normalizeEmail = (v: unknown): string | null => {
  if (typeof v !== 'string') return null
  const email = v.trim().toLowerCase()
  return email.length <= 254 && EMAIL.test(email) ? email : null
}

export function parseReset(body: unknown): ResetRequest | null {
  const b = body as Record<string, unknown> | null
  const email = normalizeEmail(b?.email)
  if (!b || !email) return null
  if (b.action === 'code') return { action: 'code', email, lang: langOf(b.lang) }
  if (b.action !== 'reset' || typeof b.code !== 'string' || typeof b.password !== 'string') return null
  if (!/^\d{6}$/.test(b.code) || b.password.length > 4096) return null
  return { action: 'reset', email, code: b.code, password: b.password }
}

export function takeQuota(
  prev: Quota | undefined,
  now: number,
  limit: { perDay: number; gapMs: number },
): Quota | null {
  const day = new Date(now).toISOString().slice(0, 10)
  const count = prev?.day === day ? prev.count : 0
  if (count >= limit.perDay) return null
  if (prev && now - prev.at < limit.gapMs) return null
  return { day, count: count + 1, at: now }
}

export function checkCode(
  doc: CodeDoc | undefined,
  matches: boolean,
  now: number,
): { ok: boolean; next: CodeDoc | null } {
  if (!doc || doc.expiresAt <= now || doc.attempts >= MAX_ATTEMPTS) return { ok: false, next: null }
  if (matches) return { ok: true, next: null }
  const attempts = doc.attempts + 1
  return { ok: false, next: attempts >= MAX_ATTEMPTS ? null : { ...doc, attempts } }
}

export const welcomeNotice = (seen: boolean, createdAt: number, now: number): LoginNotice =>
  !seen && now - createdAt < NEW_ACCOUNT_MS ? 'welcome' : null
