import type { User } from 'firebase/auth'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { syncAccount } from './sync.ts'
import type { AuthState } from './types.ts'

const Ctx = createContext<AuthState>({ user: null, loading: true, refresh: () => {} })

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ user: User | null; loading: boolean }>({ user: null, loading: true })
  const current = useRef<() => User | null>(() => null)
  useEffect(() => {
    let live = true
    let stop: (() => void) | undefined
    import('./firebase.ts')
      .then(({ auth, watchAuth }) => {
        if (!live) return
        current.current = () => auth.currentUser
        stop = watchAuth((user) => {
          setState({ user, loading: false })
          if (user) void syncAccount()
        })
      })
      .catch(() => live && setState({ user: null, loading: false }))
    return () => {
      live = false
      stop?.()
    }
  }, [])
  const refresh = useCallback(() => setState({ user: current.current(), loading: false }), [])
  return <Ctx.Provider value={{ ...state, refresh }}>{children}</Ctx.Provider>
}
export const useAuth = () => useContext(Ctx)

export function userLabel(u: User): string {
  return u.displayName || u.email?.split('@')[0] || 'Foydalanuvçi'
}

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
