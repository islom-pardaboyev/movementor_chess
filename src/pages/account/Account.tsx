import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { Footer } from '../../components/Footer.tsx'
import { Header } from '../../components/Header.tsx'
import { Icon } from '../../components/Icons.tsx'
import { StateCard } from '../../components/StateCard.tsx'
import { KeyboardCard } from '../../features/keyboard/KeyboardCard.tsx'
import { useSeo } from '../../features/seo/useSeo.ts'
import { StreakCard } from '../../features/streak/StreakCard.tsx'
import { useT } from '../../i18n/index.tsx'
import { useAuth } from '../../lib/auth-context.tsx'
import { ChessCard, LoadingCard } from './ChessCards.tsx'
import { AnalysisCard, LookCard } from './PreferenceCards.tsx'
import { ProfileCard } from './ProfileCard.tsx'
import { SecurityCard, SignInCard } from './SecurityCards.tsx'
import type { AccountTab, ChessNote, Leaving } from './types.ts'
import './Account.css'

const TABS = [
  ['preferences', 'eye'],
  ['chess', 'navGames'],
  ['keyboard', 'keyboard'],
  ['profile', 'user'],
  ['security', 'lock'],
] as const

export function Account() {
  const { t: T } = useT()
  const t = T.ui.account
  const { user, loading } = useAuth()
  const { tab } = useParams()
  const [leaving, setLeaving] = useState<Leaving>(null)
  const [note, setNote] = useState<ChessNote | null>(null)
  const [saved, setSaved] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const current: AccountTab = TABS.find(([id]) => id === tab)?.[0] ?? 'preferences'
  useSeo('account', { noindex: true })

  useEffect(() => () => clearTimeout(timer.current), [])

  const flash = () => {
    setSaved(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setSaved(false), 1800)
  }

  if (loading) {
    return (
      <div className="page" aria-busy="true">
        <Header />
        <main className="ac" role="status" aria-label={T.games.loading}>
          <div className="skel" style={{ height: 56, maxWidth: 240 }} />
          <div className="ac-layout">
            <div className="skel" style={{ height: 260 }} />
            <div className="skel" style={{ height: 520 }} />
          </div>
        </main>
      </div>
    )
  }
  if (!user) {
    if (leaving === 'deleted')
      return (
        <div className="page">
          <Header />
          <main className="ac ac-gone">
            <StateCard kind="gone" as="h1" title={t.goneTitle} text={t.goneText}>
              <Link to="/" className="ed-btn ed-btn--primary">
                {t.goneHome}
              </Link>
            </StateCard>
          </main>
          <Footer />
        </div>
      )
    const back = tab ? `/account/${tab}` : '/account'
    return <Navigate to={leaving ? '/' : `/auth?next=${encodeURIComponent(back)}`} replace />
  }

  return (
    <div className="page">
      <Header />
      <main className="ac">
        <div>
          <h1 className="ac-title">{t.title}</h1>
          <p className="ac-email">{user.email}</p>
        </div>
        {note && (
          <div className={`ac-note ${note.kind}`} role={note.kind === 'failed' ? 'alert' : 'status'}>
            <Icon name={note.kind === 'failed' ? 'warn' : 'check'} size={20} width={2.4} />
            <div>
              <b>{note.kind === 'failed' ? t.notSaved : t.saved}</b>
              <span>{note.kind === 'failed' ? note.text : t.chessSaved(note.name)}</span>
            </div>
          </div>
        )}
        <div className="ac-layout">
          <nav className="ac-nav" aria-label={t.title}>
            {TABS.map(([id, icon]) => (
              <Link key={id} to={`/account/${id}`} replace aria-current={id === current ? 'page' : undefined}>
                <Icon name={icon} size={20} width={2} />
                {t.tabs[id]}
              </Link>
            ))}
          </nav>
          <div className="ac-panel" key={current}>
            {current === 'preferences' && <LookCard onSaved={flash} />}
            {current === 'chess' && (
              <>
                <ChessCard onNote={setNote} />
                <AnalysisCard onSaved={flash} />
                <LoadingCard onSaved={flash} />
              </>
            )}
            {current === 'keyboard' && <KeyboardCard onSaved={flash} />}
            {current === 'profile' && (
              <>
                <ProfileCard user={user} onSaved={flash} />
                <StreakCard />
              </>
            )}
            {current === 'security' && (
              <>
                <SecurityCard user={user} onLeave={setLeaving} />
                <SignInCard user={user} />
              </>
            )}
          </div>
        </div>
        <div className="ac-toast" role="status">
          {saved && <span>{t.savedTick}</span>}
        </div>
      </main>
      <Footer />
    </div>
  )
}
