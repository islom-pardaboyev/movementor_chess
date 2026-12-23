export type AuthField = 'email' | 'password' | 'agree' | 'code' | 'form'

export type FieldErrors = Partial<Record<AuthField, string>>

export interface ValidateTexts {
  errEmail: string
  errEmailBad: string
  errPassword: string
  errShort: (left: number) => string
}

export type AuthNotice = 'google' | 'locked' | 'exists'
