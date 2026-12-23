import type { ReactNode } from 'react'
import { Icon } from '../../components/Icons.tsx'
import { useT } from '../../i18n/index.tsx'
import type { AuthNotice } from './types.ts'
import './auth-form.css'

interface Props {
  kind: AuthNotice
  detail: string
  onSignIn: () => void
  onReset: () => void
}

const ICON = { google: 'warn', locked: 'lock', exists: 'info' } as const

export function AuthNote({ kind, detail, onSignIn, onReset }: Props) {
  const { t: T } = useT()
  const u = T.ui.auth
  const title = { google: u.googleTitle, locked: u.lockedTitle, exists: u.existsTitle }[kind]
  let body: ReactNode = kind === 'locked' ? u.lockedText : detail
  if (kind === 'exists')
    body = (
      <>
        <button type="button" className="au-link" onClick={onSignIn}>
          {u.existsIn}
        </button>{' '}
        {u.existsOr}{' '}
        <button type="button" className="au-link" onClick={onReset}>
          {u.existsReset}
        </button>
        .
      </>
    )
  return (
    <div className={`af-note ${kind}`} role="alert">
      <Icon name={ICON[kind]} size={20} width={2} />
      <div>
        <p className="af-note-title">{title}</p>
        <p>{body}</p>
      </div>
    </div>
  )
}
