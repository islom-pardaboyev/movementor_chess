export type MailLang = 'uz' | 'en' | 'ru'

export type ResetRequest =
  { action: 'code'; email: string; lang: MailLang } | { action: 'reset'; email: string; code: string; password: string }

export interface CodeDoc {
  hash: string
  expiresAt: number
  attempts: number
}

export interface Quota {
  day: string
  count: number
  at: number
}

export interface LoginDoc {
  devices: string[]
}

export type LoginNotice = 'welcome' | 'new-device' | null
