import { useCallback, useEffect, useState } from 'react'
import { summarize } from '../../../shared/feedback/rules.ts'
import type { FeedbackAction, FeedbackItem, FeedbackList } from '../../../shared/feedback/types.ts'
import { useAuth } from '../../lib/auth-context.tsx'
import { call } from './call.ts'

interface FeedbackListState {
  status: 'loading' | 'ready' | 'error'
  items: FeedbackItem[]
  truncated: boolean
  reload: () => void
  act: (action: FeedbackAction) => Promise<boolean>
}

export function useFeedbackList(onNew?: (count: number) => void, version = 0): FeedbackListState {
  const { user } = useAuth()
  const [state, setState] = useState<Pick<FeedbackListState, 'status' | 'items' | 'truncated'>>({
    status: 'loading',
    items: [],
    truncated: false,
  })
  const [round, setRound] = useState(0)

  useEffect(() => {
    if (!user) return
    let live = true
    void (async () => {
      try {
        const res = await call(user, '/api/admin-feedback')
        if (!res.ok) throw new Error(String(res.status))
        const list = (await res.json()) as FeedbackList
        if (live) setState({ status: 'ready', ...list })
      } catch {
        if (live) setState((s) => ({ ...s, status: 'error' }))
      }
    })()
    return () => {
      live = false
    }
  }, [user, round, version])

  const { status, items, truncated } = state
  useEffect(() => {
    if (status === 'ready' && !truncated) onNew?.(summarize(items).new)
  }, [status, items, truncated, onNew])

  const reload = useCallback(() => {
    setState((s) => ({ ...s, status: 'loading' }))
    setRound((n) => n + 1)
  }, [])

  const act = useCallback<FeedbackListState['act']>(
    async (action) => {
      if (!user) return false
      try {
        const res = await call(user, '/api/admin-feedback', 'POST', action)
        if (!res.ok) return false
        const body = (await res.json()) as { item?: FeedbackItem }
        setState((s) => ({
          ...s,
          items:
            action.action === 'remove'
              ? s.items.filter((i) => i.id !== action.id)
              : action.action === 'reply'
                ? s.items.map((i) => (i.id === action.id && body.item ? body.item : i))
                : s.items.map((i) => (i.id === action.id ? { ...i, status: action.status } : i)),
        }))
        return true
      } catch {
        return false
      }
    },
    [user],
  )

  return { ...state, reload, act }
}
