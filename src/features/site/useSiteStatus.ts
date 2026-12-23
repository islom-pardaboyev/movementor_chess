import { useEffect, useState } from 'react'
import { useAuth } from '../../lib/auth-context.tsx'
import type { SiteStatus } from './types.ts'

const KEY = 'etyud:site-on'
const EVERY_MS = 60_000

export function useSiteStatus() {
  const { user, loading } = useAuth()
  const [status, setStatus] = useState<(SiteStatus & { uid: string | null }) | null>(null)

  useEffect(() => {
    let live = true
    const uid = user?.uid ?? null
    const load = async (token?: string) => {
      const res = await fetch('/api/site', token ? { headers: { authorization: `Bearer ${token}` } } : undefined)
      if (!res.ok) throw new Error(`site ${res.status}`)
      return (await res.json()) as SiteStatus
    }
    const check = async () => {
      try {
        let next = await load()
        if (next.on && user) next = await load(await user.getIdToken())
        if (next.on) localStorage.setItem(KEY, '1')
        else localStorage.removeItem(KEY)
        if (live) setStatus({ ...next, uid })
      } catch {
        if (live)
          setStatus((s) => (s?.uid === uid ? s : { on: false, until: null, message: '', ver: 0, allowed: false, uid }))
      }
    }
    void check()
    const tick = () => document.visibilityState === 'visible' && void check()
    const timer = setInterval(tick, EVERY_MS)
    document.addEventListener('visibilitychange', tick)
    return () => {
      live = false
      clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [user])

  const closed = status ? status.on && !status.allowed : localStorage.getItem(KEY) === '1'
  const pending = closed && (loading || !status || status.uid !== (user?.uid ?? null))
  return { closed, pending, until: status?.until ?? null, message: status?.message ?? '', user }
}
