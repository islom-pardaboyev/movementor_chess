import { useCallback, useEffect, useState } from 'react'
import type { NewsAction, NewsItem, NewsList } from '../../../shared/news/types.ts'
import { useAuth } from '../../lib/auth-context.tsx'
import { call } from './call.ts'

export function useNewsAdmin(version = 0) {
  const { user } = useAuth()
  const [state, setState] = useState<{ status: 'loading' | 'ready' | 'error'; items: NewsItem[] }>({
    status: 'loading',
    items: [],
  })

  useEffect(() => {
    if (!user) return
    let live = true
    void (async () => {
      try {
        const res = await call(user, '/api/news?admin=1')
        if (!res.ok) throw new Error(String(res.status))
        const list = (await res.json()) as NewsList
        if (live) setState({ status: 'ready', items: list.items })
      } catch {
        if (live) setState((s) => ({ ...s, status: 'error' }))
      }
    })()
    return () => {
      live = false
    }
  }, [user, version])

  const act = useCallback(
    async (action: NewsAction) => {
      if (!user) return false
      try {
        const res = await call(user, '/api/news', 'POST', action)
        if (!res.ok) return false
        setState({ status: 'ready', items: ((await res.json()) as NewsList).items })
        return true
      } catch {
        return false
      }
    },
    [user],
  )

  const upload = useCallback(
    async (blob: Blob) => {
      if (!user) return null
      try {
        const data = await new Promise<string>((done, fail) => {
          const reader = new FileReader()
          reader.onload = () => done(String(reader.result).split(',')[1] ?? '')
          reader.onerror = fail
          reader.readAsDataURL(blob)
        })
        const res = await call(user, '/api/news', 'POST', { action: 'image', data })
        return res.ok ? ((await res.json()) as { id: string }).id : null
      } catch {
        return null
      }
    },
    [user],
  )

  return { ...state, act, upload }
}
