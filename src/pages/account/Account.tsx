import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { Footer } from '../../components/Footer.tsx'
import { Header } from '../../components/Header.tsx'
import { Icon } from '../../components/Icons.tsx'
import { StateCard } from '../../components/StateCard.tsx'
import { UserAvatar } from '../../components/UserAvatar.tsx'
import { MIN_VISIBLE } from '../../../shared/streak/rules.ts'
import { KeyboardCard } from '../../features/keyboard/KeyboardCard.tsx'
import { useSeo } from '../../features/seo/useSeo.ts'
import { useStreak } from '../../features/streak/context.ts'
import { Flame } from '../../features/streak/Flame.tsx'
import { StreakCard } from '../../features/streak/StreakCard.tsx'
import { useT } from '../../i18n/index.tsx'
import { useAuth, userLabel } from '../../lib/auth-context.tsx'
import { ChessCard, LoadingCard } from './ChessCards.tsx'
import { AnalysisCard, LookCard } from './PreferenceCards.tsx'
import { ProfileCard } from './ProfileCard.tsx'
import { SecurityCards } from './SecurityCards.tsx'
import { Section } from './Section.tsx'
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
  const { streak } = useStreak()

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
          <div className="skel" style={{ height: 84, maxWidth: 320 }} />
          <div className="skel" style={{ height: 58 }} />
          <div className="skel" style={{ height: 520 }} />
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

  const chessName = localStorage.getItem('etyud:chesscom-user')?.trim()

  return (
    <div className="page">
      <Header />
      <main className="ac">
        <header className="ac-head">
          <span className="ac-ring">
            <UserAvatar user={user} className="ac-face" />
          </span>
          <div className="ac-who">
            <h1 className="ac-title">
              <span className="sr-only">{t.title}: </span>
              {userLabel(user)}
            </h1>
            <p className="ac-email">{user.email}</p>
          </div>
          <div className="ac-chips">
            {chessName && (
              <Link to="/account/chess" replace className="ac-chip">
                <Icon name="navGames" size={17} width={2} />
                {chessName}
              </Link>
            )}
            {streak > 0 && (
              <Link to="/account/profile" replace className="ac-chip">
                <Flame size={18} live={false} />
                {T.ui.streak.card(streak)}
              </Link>
            )}
          </div>
        </header>
        <nav className="ac-nav" aria-label={t.title}>
          {TABS.map(([id, icon]) => (
            <Link
              key={id}
              to={`/account/${id}`}
              replace
              data-tab={id}
              aria-current={id === current ? 'page' : undefined}
            >
              <Icon name={icon} size={18} width={2} />
              <span>{t.tabs[id]}</span>
            </Link>
          ))}
        </nav>
        {note && (
          <div className={`ac-note ${note.kind}`} role={note.kind === 'failed' ? 'alert' : 'status'}>
            <Icon name={note.kind === 'failed' ? 'warn' : 'check'} size={20} width={2.4} />
            <div>
              <b>{note.kind === 'failed' ? t.notSaved : t.saved}</b>
              <span>{note.kind === 'failed' ? note.text : t.chessSaved(note.name)}</span>
            </div>
          </div>
        )}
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
              {streak > 0 && (
                <Section
                  id="ac-streak-title"
                  title={t.streakTitle}
                  about={streak >= MIN_VISIBLE ? T.ui.streak.text : T.ui.streak.start}
                >
                  <StreakCard bare />
                </Section>
              )}
            </>
          )}
          {current === 'security' && <SecurityCards user={user} onLeave={setLeaving} />}
        </div>
        <div className="ac-toast" role="status">
          {saved && <span>{t.savedTick}</span>}
        </div>
      </main>
      <Footer />
    </div>
  )
}
