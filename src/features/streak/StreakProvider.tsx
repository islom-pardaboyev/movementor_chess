import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { localDay, MIN_VISIBLE } from '../../../shared/streak/rules.ts'
import { useAuth } from '../../lib/auth-context.tsx'
import { sendVisit } from './api.ts'
import { StreakCtx } from './context.ts'
import { StreakToast } from './StreakToast.tsx'

const KEY = 'etyud:streak'
interface Saved {
  uid: string
  day: string
  streak: number
  best: number
}
function readSaved(uid: string): Saved | null {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Saved | null
    return s?.uid === uid ? s : null
  } catch {
    return null
  }
}

export function StreakProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [saved, setSaved] = useState<Saved | null>(null)
  const [celebrate, setCelebrate] = useState<number | null>(null)

  useEffect(() => {
    setSaved(null)
    setCelebrate(null)
    if (!user) return
    let live = true
    let sending = false
    const check = async () => {
      const day = localDay()
      const cached = readSaved(user.uid)
      if (cached?.day === day) return setSaved(cached)
      if (sending) return
      sending = true
      try {
        const r = await sendVisit(user, day)
        const next = { uid: user.uid, day, streak: r.streak, best: r.best }
        localStorage.setItem(KEY, JSON.stringify(next))
        if (!live) return
        setSaved(next)
        if (r.incremented && r.streak >= MIN_VISIBLE) setCelebrate(r.streak)
      } catch {
      } finally {
        sending = false
      }
    }
    void check()
    const onVisible = () => document.visibilityState === 'visible' && void check()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      live = false
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [user])

  const dismiss = useCallback(() => setCelebrate(null), [])
  return (
    <StreakCtx.Provider value={{ streak: saved?.streak ?? 0, best: saved?.best ?? 0, celebrate, dismiss }}>
      {children}
      {celebrate !== null && <StreakToast days={celebrate} onClose={dismiss} />}
    </StreakCtx.Provider>
  )
}
