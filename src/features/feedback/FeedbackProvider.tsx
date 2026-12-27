import { Icon } from '../../components/Icons.tsx'
import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useT } from '../../i18n/index.tsx'
import { useAuth } from '../../lib/auth-context.tsx'
import { FeedbackCtx } from './context.ts'
import { FeedbackDialog } from './FeedbackDialog.tsx'
import { CRASH_NOTE_KEY, type FeedbackState } from './types.ts'
import './feedback.css'

const HIDDEN = ['/admin', '/messages', '/auth']

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const { t: T } = useT()
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const [shown, setShown] = useState(false)
  const [sent, setSent] = useState(0)
  const onSent = useCallback(() => setSent((n) => n + 1), [])
  const canSend = !!user
  const [from, setFrom] = useState(pathname)
  if (pathname !== from && pathname !== '/messages' && pathname !== '/auth') setFrom(pathname)
  const open = useCallback(() => setShown(true), [])
  const params = new URLSearchParams(search)
  const reporting = params.get('feedback') === 'bug'
  const close = () => {
    setShown(false)
    if (!reporting) return
    sessionStorage.removeItem(CRASH_NOTE_KEY)
    params.delete('feedback')
    void navigate({ pathname, search: params.toString() }, { replace: true })
  }
  const value = useMemo<FeedbackState>(
    () => ({ canSend, open, sent, from, onSent }),
    [canSend, open, sent, from, onSent],
  )
  const hidden = HIDDEN.some((p) => pathname === p || pathname.startsWith(`${p}/`))
  return (
    <FeedbackCtx.Provider value={value}>
      {children}
      {canSend && !hidden && (
        <button type="button" className="fb-fab" onClick={open}>
          <Icon name="edit" size={20} />
          <span>{T.feedback.open}</span>
        </button>
      )}
      {(shown || reporting) && canSend && (
        <FeedbackDialog
          note={reporting ? sessionStorage.getItem(CRASH_NOTE_KEY) : null}
          onClose={close}
          onSent={onSent}
        />
      )}
    </FeedbackCtx.Provider>
  )
}
