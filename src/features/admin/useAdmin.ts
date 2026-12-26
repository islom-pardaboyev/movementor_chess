import { useCallback, useEffect, useState } from 'react'
import type { AccessState } from '../../../shared/admin/types.ts'
import { useAuth } from '../../lib/auth-context.tsx'
import { serial } from '../../lib/serial.ts'
import { call } from './call.ts'
import { allowedChange, type Change } from './optimistic.ts'
import type { AdminData, AdminError, AdminState, LoginError } from './types.ts'

export function useAdmin(): AdminState {
  const { user, loading } = useAuth()
  const [state, setState] = useState<Pick<AdminState, 'status' | 'data' | 'updatedAt'>>({
    status: 'loading',
    data: null,
    updatedAt: 0,
  })
  const [round, setRound] = useState(0)
  const [reloading, setReloading] = useState(false)

  useEffect(() => {
    if (loading) return
    if (!user) return setState({ status: 'denied', data: null, updatedAt: 0 })
    let live = true
    const set = (status: AdminState['status'], data: AdminData | null = null) =>
      live && setState({ status, data, updatedAt: data ? Date.now() : 0 })
    void (async () => {
      try {
        const gate = await call(user, '/api/admin-login')
        if (gate.status === 401 || gate.status === 403) return void set('denied')
        if (!gate.ok) return void set('error')
        if (!((await gate.json()) as { session: boolean }).session) return void set('login')
        const res = await call(user, '/api/admin')
        if (!res.ok) return void set(res.status === 401 ? 'login' : 'error')
        set('ready', (await res.json()) as AdminData)
      } catch {
        set('error')
      } finally {
        if (live) setReloading(false)
      }
    })()
    return () => {
      live = false
    }
  }, [user, loading, round])

  const reload = useCallback(() => {
    setReloading(true)
    setRound((n) => n + 1)
  }, [])

  const logIn = useCallback<AdminState['logIn']>(
    async (login, password) => {
      if (!user) return 'server'
      try {
        const res = await call(user, '/api/admin-login', 'POST', { login, password })
        if (res.ok) {
          setRound((n) => n + 1)
          return null
        }
        const { error } = (await res.json()) as { error: LoginError }
        return error === 'credentials' || error === 'locked' || error === 'not-configured' ? error : 'server'
      } catch {
        return 'server'
      }
    },
    [user],
  )

  const logOut = useCallback(async () => {
    if (user) await call(user, '/api/admin-login', 'DELETE').catch(() => {})
    setState({ status: 'login', data: null, updatedAt: 0 })
  }, [user])

  const { data } = state
  const [queue] = useState(serial)
  const act = useCallback<AdminState['act']>(
    async (action) => {
      if (!user) return 'unauthorized'
      const change = allowedChange(data?.allowed ?? [], action, user.email ?? '')
      const edit = (f: Change<string>['apply']) =>
        setState((s) => ({ ...s, data: s.data && { ...s.data, allowed: f(s.data.allowed) } }))
      if (change) edit(change.apply)
      const fail = (error: AdminError) => {
        if (change) edit(change.undo)
        return error
      }
      try {
        const res = await queue(() => call(user, '/api/admin', 'POST', action))
        if (res.status === 401) setState({ status: 'login', data: null, updatedAt: 0 })
        const body = (await res.json()) as AccessState & { error?: AdminError }
        if (!res.ok) return fail(body.error ?? 'server')
        if (!change)
          setState((s) => ({
            ...s,
            data: s.data && {
              ...s.data,
              site: body.site,
              ...(action.action !== 'maintenance' && { allowed: body.allowed }),
            },
          }))
        return null
      } catch {
        return fail('server')
      }
    },
    [user, data, queue],
  )

  return { ...state, email: user?.email ?? '', reload, reloading, logIn, logOut, act }
}
