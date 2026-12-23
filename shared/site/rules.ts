import type { AccessLists, Account } from './types.ts'

export const MAX_MESSAGE = 200
export const normalizeEmail = (email: string) => email.trim().toLowerCase()
export const isEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

export function isListed(account: Account | null, list: string[]): boolean {
  if (!account?.verified) return false
  const email = normalizeEmail(account.email)
  return list.some((e) => normalizeEmail(e) === email)
}

export const isAllowed = (account: Account | null, lists: AccessLists) =>
  isListed(account, lists.admins) || isListed(account, lists.allowed)
