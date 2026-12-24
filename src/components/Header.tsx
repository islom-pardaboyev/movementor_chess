import { useEffect, useLayoutEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { useT } from '../i18n/index.tsx'
import { BrandMark, BrandName } from './BrandMark.tsx'
import { Icon } from './Icons.tsx'
import { LangSwitch } from './LangSwitch.tsx'
import { ModeToggle } from '../features/appearance/ModeToggle.tsx'
import { useAuth, userLabel } from '../lib/auth-context.tsx'
import { useMessages } from '../features/messages/context.ts'
import { isHomePath } from '../i18n/urls.ts'
import { useUnsolved } from '../features/train/useUnsolved.ts'
import { StreakChip } from '../features/streak/StreakChip.tsx'
import { UserAvatar } from './UserAvatar.tsx'
import { NavBadge } from './NavBadge.tsx'
import { wrappedShown } from '../features/wrapped/config.ts'

export function Logo() {
  return (
    <Link to="/" className="logo" aria-label="MoveMentor">
      <BrandMark className="logo-mark" />
      <BrandName className="logo-name h" />
    </Link>
  )
}

const SIDE_KEY = 'etyud:side'
const NARROW = '(max-width: 1279px)'

function useSideMini() {
  const [choice, setChoice] = useState(() => localStorage.getItem(SIDE_KEY))
  const [narrow, setNarrow] = useState(() => window.matchMedia(NARROW).matches)
  useEffect(() => {
    const m = window.matchMedia(NARROW)
    const on = () => setNarrow(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  const mini = choice ? choice === 'mini' : narrow
  useLayoutEffect(() => {
    document.documentElement.dataset.side = mini ? 'mini' : 'full'
  }, [mini])
  const toggle = () => {
    const next = mini ? 'full' : 'mini'
    localStorage.setItem(SIDE_KEY, next)
    setChoice(next)
  }
  return [mini, toggle] as const
}

export function Header() {
  const { t: T } = useT()
  const { user, loading } = useAuth()
  const { pathname } = useLocation()
  const [mini, toggle] = useSideMini()
  const { unread, newsUnread } = useMessages()
  const inbox = unread + newsUnread
  const todo = useUnsolved(!!user)
  const item = (on: boolean) => `sb-link${on ? ' on' : ''}`
  return (
    <header className="sb">
      <Logo />
      <nav className="sb-nav" aria-label={T.nav.menu}>
        <NavLink to="/" end className={() => item(isHomePath(pathname))} title={T.nav.home}>
          <Icon name="navHome" size={22} width={1.9} className="sb-i" />
          <span>{T.nav.home}</span>
        </NavLink>
        <NavLink to="/games" className={({ isActive }) => item(isActive)} title={T.nav.games}>
          <Icon name="navGames" size={22} width={1.9} className="sb-i" />
          <span>{T.nav.games}</span>
        </NavLink>
        <NavLink to="/train" className={({ isActive }) => item(isActive)} title={T.nav.train}>
          <Icon name="navTrain" size={22} width={1.9} className="sb-i" />
          <span>{T.nav.train}</span>
          <NavBadge id="train" n={todo} tone="warn" label={T.nav.train} />
        </NavLink>
        {user && (
          <NavLink to="/messages" className={({ isActive }) => item(isActive)} title={T.nav.messages}>
            <Icon name="navMessages" size={22} width={1.9} className="sb-i" />
            <span>{T.nav.messages}</span>
            <NavBadge id="messages" n={inbox} label={T.nav.messages} />
          </NavLink>
        )}
        {user && wrappedShown() && (
          <NavLink to="/wrapped" className={({ isActive }) => `${item(isActive)} sb-tab-wide`} title={T.nav.wrapped}>
            <Icon name="navWrapped" size={22} width={1.9} className="sb-i" />
            <span>{T.nav.wrapped}</span>
            <span className="sb-badge sb-new">{T.nav.fresh}</span>
          </NavLink>
        )}
        <NavLink to="/account" className={({ isActive }) => `${item(isActive)} sb-tab-account`}>
          <Icon name="navAccount" size={22} width={1.9} className="sb-i" />
          <span>{T.ui.account.title}</span>
        </NavLink>
      </nav>
      <div className="sb-foot">
        <button
          type="button"
          className="sb-link sb-toggle"
          aria-expanded={!mini}
          aria-label={mini ? T.nav.expand : T.nav.collapse}
          title={mini ? T.nav.expand : T.nav.collapse}
          onClick={toggle}
        >
          <Icon name={mini ? 'next' : 'back'} size={20} width={2} className="sb-i" />
          <span>{T.nav.collapse}</span>
        </button>
        <ModeToggle className="sb-link sb-mode" toLight={T.appearance.toLight} toDark={T.appearance.toDark} />
        <StreakChip />
        {!loading && !user && <LangSwitch />}
        {!loading &&
          (user ? (
            <Link
              to="/account"
              className={`user-chip${pathname.startsWith('/account') ? ' on' : ''}`}
              aria-label={userLabel(user)}
              aria-current={pathname.startsWith('/account') ? 'page' : undefined}
              title={T.ui.account.title}
            >
              <UserAvatar user={user} className="user-av" />
              <span className="user-name">{userLabel(user)}</span>
            </Link>
          ) : (
            <Link to="/auth" className="ed-btn ed-btn--secondary ed-btn--sm sb-signin" title={T.nav.signIn}>
              <Icon name="user" size={18} />
              <span>{T.nav.signIn}</span>
            </Link>
          ))}
      </div>
    </header>
  )
}
