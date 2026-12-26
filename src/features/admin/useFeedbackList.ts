import { useCallback, useEffect, useState } from 'react'
import { summarize } from '../../../shared/feedback/rules.ts'
import type { FeedbackAction, FeedbackItem, FeedbackList } from '../../../shared/feedback/types.ts'
import { useAuth } from '../../lib/auth-context.tsx'
import { serial } from '../../lib/serial.ts'
import { call } from './call.ts'
import { feedbackChange, type Change } from './optimistic.ts'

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

  const [queue] = useState(serial)
  const act = useCallback<FeedbackListState['act']>(
    async (action) => {
      if (!user) return false
      const change = feedbackChange(items, action, Date.now())
      const edit = (f: Change<FeedbackItem>['apply']) => setState((s) => ({ ...s, items: f(s.items) }))
      edit(change.apply)
      try {
        const res = await queue(() => call(user, '/api/admin-feedback', 'POST', action))
        if (!res.ok) throw new Error(String(res.status))
        const { item } = (await res.json()) as { item?: FeedbackItem }
        if (action.action === 'reply' && item) edit((now) => now.map((i) => (i.id === item.id ? item : i)))
        return true
      } catch {
        edit(change.undo)
        return false
      }
    },
    [user, items, queue],
  )

  return { ...state, reload, act }
}
