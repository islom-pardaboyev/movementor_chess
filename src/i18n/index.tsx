import { useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { pushSetting, SYNCED_EVENT } from '../lib/sync.ts'
import { LangCtx, type Ctx, type Lang } from './context.ts'
import { en } from './en.ts'
import { ru } from './ru.ts'
import { initialLang } from './urls.ts'
import { uz, type Dict } from './uz.ts'

export type { Lang }
export const LANGS: Lang[] = ['uz', 'en', 'ru']
const dicts: Record<Lang, Dict> = { uz, en, ru }
const KEY = 'etyud:lang'
const htmlLang: Record<Lang, string> = { uz: 'uz', en: 'en', ru: 'ru' }

function initial(): Lang {
  let stored: string | null = null
  try {
    stored = localStorage.getItem(KEY)
  } catch {}
  return initialLang(location.pathname, stored, navigator.language)
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initial)
  useEffect(() => {
    document.documentElement.lang = htmlLang[lang]
  }, [lang])
  useEffect(() => {
    try {
      if (localStorage.getItem(KEY) === null) localStorage.setItem(KEY, lang)
    } catch {}
  }, [lang])
  useEffect(() => {
    const on = () => setLangState(initial())
    window.addEventListener(SYNCED_EVENT, on)
    return () => window.removeEventListener(SYNCED_EVENT, on)
  }, [])
  const value = useMemo<Ctx>(
    () => ({
      lang,
      t: dicts[lang],
      setLang: (l) => {
        setLangState(l)
        try {
          localStorage.setItem(KEY, l)
          pushSetting('lang')
        } catch {}
      },
    }),
    [lang],
  )
  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>
}

export const useT = () => {
  const ctx = useContext(LangCtx)
  if (!ctx) throw new Error("useT: LangProvider yo'q")
  return ctx
}
export const dictionaries = dicts
