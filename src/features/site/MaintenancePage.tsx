import type { User } from 'firebase/auth'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { BrandMark, BrandName } from '../../components/BrandMark.tsx'
import { TELEGRAM_URL } from '../../components/social.ts'
import { LineIcon } from '../../components/LineIcon.tsx'
import { useT } from '../../i18n/index.tsx'
import { SystemPage } from './SystemPage.tsx'

const SCENE = {
  fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR',
  drops: ['b8', 'd8', 'g8', 'b7', 'e7', 'c2', 'f2', 'b1', 'e1'],
}
const two = (n: number) => String(n).padStart(2, '0')

function useSecondsLeft(until: number | null) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = setInterval(() => setNow(Date.now()), calm ? 60_000 : 1000)
    return () => clearInterval(timer)
  }, [])
  return until === null ? 0 : Math.max(0, Math.round((until - now) / 1000))
}

const signOut = () => import('../../lib/firebase.ts').then((m) => m.signOut())

export function MaintenancePage({
  user,
  until,
  message,
}: {
  user: User | null
  until: number | null
  message: string
}) {
  const { t: T, lang } = useT()
  const left = useSecondsLeft(until)
  const M = T.maintenance
  const at = left > 0 && until !== null ? new Intl.DateTimeFormat(lang, { timeStyle: 'short' }).format(until) : null
  const units = [
    [Math.floor(left / 3600), M.hours],
    [Math.floor((left % 3600) / 60), M.minutes],
    [left % 60, M.seconds],
  ] as const

  return (
    <SystemPage
      brand={
        <span className="sys-brand">
          <BrandMark className="brand-mark" />
          <BrandName className="brand-name" />
        </span>
      }
      corner={
        user ? (
          <button type="button" className="ed-btn ed-btn--secondary ed-btn--sm" onClick={() => void signOut()}>
            {T.nav.signOut}
          </button>
        ) : (
          <Link to="/auth" className="ed-btn ed-btn--secondary ed-btn--sm">
            {M.signIn}
          </Link>
        )
      }
      scene={SCENE}
      title={M.title}
      text={message || M.text}
    >
      {at ? (
        <div className="sys-timer">
          <span>{M.left}</span>
          <div role="timer">
            {units.map(([value, label]) => (
              <span key={label}>
                <b>{two(value)}</b>
                {label}
              </span>
            ))}
          </div>
          <span>{M.opensAt(at)}</span>
        </div>
      ) : (
        <p className="sys-pill">{M.soon}</p>
      )}
      <div className="sys-actions">
        <button type="button" className="ed-btn ed-btn--primary" onClick={() => window.location.reload()}>
          <LineIcon name="refresh" size={20} />
          {M.check}
        </button>
        <a className="ed-btn ed-btn--secondary" href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
          {M.telegram}
        </a>
      </div>
    </SystemPage>
  )
}
