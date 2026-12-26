import { Link, useLocation } from 'react-router'
import { Icon } from '../../components/Icons.tsx'
import { LineIcon } from '../../components/LineIcon.tsx'
import { ModeToggle } from '../../features/appearance/ModeToggle.tsx'
import { useAppearance } from '../../features/appearance/store.ts'
import { Brand } from './Brand.tsx'

const GROUPS = [
  {
    title: '',
    links: [
      ['/admin', 'Statistics', 'chart'],
      ['/admin/feedback', 'Feedback', 'mail'],
      ['/admin/chesscom', 'Chess.com', 'users'],
    ],
  },
  {
    title: 'Content',
    links: [
      ['/admin/drills', 'Drills', 'target'],
      ['/admin/news', 'News', 'bell'],
    ],
  },
  { title: 'Site', links: [['/admin/maintenance', 'Maintenance', 'wrench']] },
] as const

interface Props {
  fresh: number
  closed: boolean
  updatedAt: number
  email: string
  reloading: boolean
  onReload: () => void
  onLogOut: () => void
}

export function Rail({ fresh, closed, updatedAt, email, reloading, onReload, onLogOut }: Props) {
  const { pathname } = useLocation()
  const theme = useAppearance()
  const current = (to: string) => (to === '/admin' ? pathname === to : pathname.startsWith(to)) && 'page'
  return (
    <header className="adm-side" data-theme={theme === 'dark' ? 'light' : 'dark'}>
      <Brand />
      <nav className="adm-nav" aria-label="Admin sections">
        {GROUPS.map((group) => (
          <div key={group.title}>
            {group.title && <p>{group.title}</p>}
            {group.links.map(([to, label, icon]) => (
              <Link key={to} to={to} aria-current={current(to) || undefined}>
                {icon === 'mail' || icon === 'target' || icon === 'bell' ? (
                  <Icon name={icon} size={20} width={2} />
                ) : (
                  <LineIcon name={icon} size={20} />
                )}
                {label}
                {icon === 'mail' && fresh > 0 && <span className="adm-tabcount">{fresh}</span>}
              </Link>
            ))}
          </div>
        ))}
      </nav>
      <div className="adm-tools">
        <Link className="adm-live" to="/admin/maintenance">
          <i className={closed ? 'off' : undefined} aria-hidden="true" />
          <span>
            <b>{closed ? 'The site is closed' : 'The site is live'}</b>
            <span>
              {closed
                ? 'Only allowed people'
                : `Updated ${new Intl.DateTimeFormat('en-GB', { timeStyle: 'short' }).format(updatedAt)}`}
            </span>
          </span>
        </Link>
        <div>
          <Link className="adm-icon" to="/" aria-label="Open the site" title="Open the site">
            <LineIcon name="globe" size={20} />
          </Link>
          <ModeToggle className="adm-icon mode-btn" toLight="Light theme" toDark="Dark theme" />
          <button type="button" className="adm-icon" aria-label="Reload" disabled={reloading} onClick={onReload}>
            <LineIcon name={reloading ? 'spinner' : 'refresh'} size={20} />
          </button>
          <button type="button" className="adm-logout" title={email} onClick={onLogOut}>
            Log out
            <LineIcon name="logout" size={18} />
          </button>
        </div>
      </div>
    </header>
  )
}
