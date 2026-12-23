import { createContext } from 'react'
import type { Dict } from './uz.ts'

export type Lang = 'uz' | 'en' | 'ru'
export interface Ctx {
  lang: Lang
  t: Dict
  setLang: (l: Lang) => void
}

export const LangCtx = createContext<Ctx | null>(null)
