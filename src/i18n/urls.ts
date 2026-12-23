import type { Lang } from './context.ts'

export const HOME_PATHS: Record<Lang, string> = { uz: '/', en: '/en', ru: '/ru' }
const PUBLIC = ['/', '/privacy', '/terms', '/cookies']

const trim = (pathname: string) => pathname.replace(/\/+$/, '') || '/'

export const isHomePath = (pathname: string) => Object.values(HOME_PATHS).includes(trim(pathname))

export function initialLang(pathname: string, stored: string | null, browser: string): Lang {
  const path = trim(pathname)
  if (path === HOME_PATHS.en) return 'en'
  if (path === HOME_PATHS.ru) return 'ru'
  if (stored === 'uz' || stored === 'en' || stored === 'ru') return stored
  if (PUBLIC.includes(path)) return 'uz'
  const n = browser.slice(0, 2)
  return n === 'ru' ? 'ru' : n === 'en' ? 'en' : 'uz'
}

export const LANG_SHORT = { uz: 'Özb', en: 'Eng', ru: 'Rus' } as const
