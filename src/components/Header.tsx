import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { useT } from '../i18n/index.tsx'
import { BrandMark, BrandName } from './BrandMark.tsx'
import { Icon } from './Icons.tsx'
import { LangSwitch } from './LangSwitch.tsx'
import { ModeToggle } from '../features/appearance/ModeToggle.tsx'
import { useAuth } from '../lib/auth-context.tsx'
import { useMessages } from '../features/messages/context.ts'
import { isHomePath } from '../i18n/urls.ts'
import { useUnsolved } from '../features/train/useUnsolved.ts'
import { StreakChip } from '../features/streak/StreakChip.tsx'
import { NavBadge } from './NavBadge.tsx'
import { wrappedShown } from '../features/wrapped/config.ts'
import { Hint } from '../features/keyboard/Hint.tsx'
import { SidebarKeys } from '../features/keyboard/SidebarKeys.tsx'
import { useShortcutProps } from '../features/keyboard/useShortcutProps.ts'
import { NavIcon } from '../features/sidebar/NavIcon.tsx'
import { AccountMenu } from '../features/sidebar/AccountMenu.tsx'
import { HolidayTree } from '../features/holiday/HolidayTree.tsx'
import { HolidayCard } from '../features/holiday/HolidayCard.tsx'
import { toggleSide, useSideMini } from '../features/sidebar/store.ts'

let drawn = false

export function Logo() {
  const [still] = useState(() => drawn)
  useEffect(() => {
    drawn = true
  }, [])
  return (
    <Link to="/" className="logo" aria-label="MoveMentor">
      <BrandMark className={still ? 'logo-mark mk-still' : 'logo-mark'} />
      <BrandName className="logo-name h" />
    </Link>
  )
}

export function Header() {
  const { t: T } = useT()
  const { user, loading } = useAuth()
  const { pathname } = useLocation()
  const mini = useSideMini()
  const [first] = useState(() => !drawn)
  const shortcut = useShortcutProps()
  const { unread, newsUnread } = useMessages()
  const inbox = unread + newsUnread
  const todo = useUnsolved(!!user)
  const item = (on: boolean) => `sb-link${on ? ' on' : ''}`
  const counted = (label: string, n: number | null) => (mini && n ? `${label} · ${n}` : label)
  return (
    <header className={first ? 'sb sb-enter' : 'sb'}>
      <div className="sb-head">
        <div className="sb-brand">
          <Logo />
          <HolidayTree />
        </div>
        <button
          type="button"
          className="sb-link sb-toggle"
          aria-expanded={!mini}
          aria-label={mini ? T.nav.expand : T.nav.collapse}
          title={mini ? T.nav.expand : T.nav.collapse}
          onClick={toggleSide}
          {...shortcut('sidebar')}
        >
          <Icon name="back" size={18} width={2} className="sb-i" />
          <Hint action="sidebar" />
        </button>
      </div>
      {user && (
        <Link to="/games" className="sb-cta" aria-label={T.nav.review}>
          <Icon name="plus" size={20} className="sb-i" />
          <span className="sb-lb">{T.nav.review}</span>
        </Link>
      )}
      <nav className="sb-nav" aria-label={T.nav.menu}>
        <NavLink to="/" end {...shortcut('home')} className={() => item(isHomePath(pathname))}>
          <NavIcon name="home" />
          <span className="sb-lb">{T.nav.home}</span>
          <Hint action="home" row />
        </NavLink>
        <span className="sb-sec" aria-hidden="true">
          {T.nav.analyze}
        </span>
        <NavLink to="/games" {...shortcut('games')} className={({ isActive }) => item(isActive)}>
          <NavIcon name="games" />
          <span className="sb-lb">{T.nav.games}</span>
          <Hint action="games" row />
        </NavLink>
        <NavLink to="/train" {...shortcut('train')} className={({ isActive }) => item(isActive)}>
          <NavIcon name="train" />
          <span className="sb-lb">{counted(T.nav.train, todo)}</span>
          <NavBadge id="train" n={todo} tone="warn" label={T.nav.train} />
          <Hint action="train" row />
        </NavLink>
        {user && (
          <>
            <span className="sb-sec" aria-hidden="true">
              {T.nav.more}
            </span>
            <NavLink to="/messages" {...shortcut('messages')} className={({ isActive }) => item(isActive)}>
              <NavIcon name="messages" />
              <span className="sb-lb">{counted(T.nav.messages, inbox)}</span>
              <NavBadge id="messages" n={inbox} label={T.nav.messages} />
              <Hint action="messages" row />
            </NavLink>
          </>
        )}
        {user && wrappedShown() && (
          <NavLink to="/wrapped" {...shortcut('wrapped')} className={({ isActive }) => `${item(isActive)} sb-tab-wide`}>
            <NavIcon name="wrapped" />
            <span className="sb-lb">{T.nav.wrapped}</span>
            <span className="sb-badge sb-new">{T.nav.fresh}</span>
            <Hint action="wrapped" />
          </NavLink>
        )}
      </nav>
      <div className="sb-foot">
        <HolidayCard />
        <SidebarKeys />
        <StreakChip />
        {!loading && !user && <LangSwitch />}
        <div className="sb-tools">
          <span className="sb-tool">
            <ModeToggle
              className="sb-link sb-mode"
              text={T.nav.theme}
              toLight={T.appearance.toLight}
              toDark={T.appearance.toDark}
              {...shortcut('theme')}
            />
            <Hint action="theme" />
          </span>
          {user && (
            <span className="sb-tool sb-set">
              <NavLink to="/account" {...shortcut('account')} className={({ isActive }) => item(isActive)}>
                <Icon name="sliders" size={18} width={2} className="sb-i" />
                <span className="sb-lb">{T.nav.settings}</span>
              </NavLink>
              <Hint action="account" />
            </span>
          )}
        </div>
        {!loading && (
          <div className="sb-account">
            {user ? (
              <AccountMenu user={user} />
            ) : (
              <Link to="/auth" className="ed-btn ed-btn--secondary ed-btn--sm sb-signin" title={T.nav.signIn}>
                <Icon name="user" size={18} />
                <span>{T.nav.signIn}</span>
              </Link>
            )}
          </div>
        )}
      </div>
    </header>
  )
}
