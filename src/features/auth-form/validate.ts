import type { AuthField, AuthNotice, ValidateTexts } from './types.ts'

const MIN_PASSWORD = 8

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function emailError(email: string, t: ValidateTexts) {
  const value = email.trim()
  if (!value) return t.errEmail
  return EMAIL.test(value) ? undefined : t.errEmailBad
}

export function passwordError(password: string, isNew: boolean, t: ValidateTexts) {
  if (!password) return t.errPassword
  const left = MIN_PASSWORD - password.length
  return isNew && left > 0 ? t.errShort(left) : undefined
}

export function codeField(code: string): AuthField {
  if (code === 'auth/invalid-email' || code === 'auth/email-already-in-use') return 'email'
  if (['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found', 'auth/weak-password'].includes(code))
    return 'password'
  return 'form'
}

export function codeNotice(code: string): AuthNotice | null {
  if (['auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/popup-blocked'].includes(code))
    return 'google'
  if (code === 'auth/too-many-requests') return 'locked'
  return code === 'auth/email-already-in-use' ? 'exists' : null
}
