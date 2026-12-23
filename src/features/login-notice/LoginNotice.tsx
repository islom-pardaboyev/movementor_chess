import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { useT } from '../../i18n/index.tsx'
import { useAuth } from '../../lib/auth-context.tsx'
import { DEVICE_KEY, reportedKey } from './types.ts'

const DELAY_MS = 3000
const sending = new Set<string>()

export function LoginNotice() {
  const { user } = useAuth()
  const { lang } = useT()
  const { pathname } = useLocation()

  useEffect(() => {
    if (!user || pathname === '/auth') return
    const key = reportedKey(user.uid)
    if (sending.has(user.uid) || localStorage.getItem(key)) return
    const timer = setTimeout(() => {
      let device = localStorage.getItem(DEVICE_KEY)
      if (!device) {
        device = crypto.randomUUID()
        localStorage.setItem(DEVICE_KEY, device)
      }
      sending.add(user.uid)
      user
        .getIdToken()
        .then((token) =>
          fetch('/api/login', {
            method: 'POST',
            headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
            body: JSON.stringify({ device, lang }),
          }),
        )
        .then((res) => {
          if (res.ok) localStorage.setItem(key, '1')
        })
        .catch((e: unknown) => console.warn('login notice', e))
        .finally(() => sending.delete(user.uid))
    }, DELAY_MS)
    return () => clearTimeout(timer)
  }, [user, pathname, lang])

  return null
}
