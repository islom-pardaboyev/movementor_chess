import './admin.css'
import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { Icon } from '../../components/Icons.tsx'
import { Initial, LineIcon } from '../../components/LineIcon.tsx'
import { Loader } from '../../components/Loader.tsx'
import { useAdmin } from '../../features/admin/useAdmin.ts'
import { ModeToggle } from '../../features/appearance/ModeToggle.tsx'
import { NotFound } from '../NotFound.tsx'
import { AdminLogin } from './AdminLogin.tsx'
import { Brand } from './Brand.tsx'
import { Chesscom } from './Chesscom.tsx'
import { Dashboard } from './Dashboard.tsx'
import { Drills } from './Drills.tsx'
import { Feedback } from './Feedback.tsx'
import { Maintenance } from './Maintenance.tsx'
import { News } from './News.tsx'
import { formatUntil } from './format.ts'

export function Admin() {
  const admin = useAdmin()
  const { pathname } = useLocation()
  const onMaintenance = pathname.startsWith('/admin/maintenance')
  const onChesscom = pathname.startsWith('/admin/chesscom')
  const onFeedback = pathname.startsWith('/admin/feedback')
  const onDrills = pathname.startsWith('/admin/drills')
  const onNews = pathname.startsWith('/admin/news')
  const [newCount, setNewCount] = useState<number | null>(null)
  const onNew = useCallback((n: number) => setNewCount(n), [])

  useEffect(() => {
    document.title = 'MoveMentor — Admin'
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.append(meta)
    return () => meta.remove()
  }, [pathname])

  if (admin.status === 'loading') return <Loader />
  if (admin.status === 'denied') return <NotFound />
  if (admin.status === 'login') return <AdminLogin logIn={admin.logIn} />
  if (admin.status === 'error' || !admin.data)
    return (
      <div className="adm adm-center">
        <p>Something went wrong while loading the admin panel.</p>
        <button type="button" className="adm-btn" onClick={admin.reload}>
          Try again
        </button>
      </div>
    )

  const { data } = admin
  const fresh = newCount ?? data.feedbackNew
  const current = (on: boolean) => (on ? 'page' : undefined)
  return (
    <div className="adm adm-shell">
      <header className="adm-side">
        <Brand />
        <nav className="adm-nav" aria-label="Admin sections">
          <Link to="/admin" aria-current={current(!(onMaintenance || onChesscom || onFeedback || onDrills || onNews))}>
            <LineIcon name="chart" size={18} />
            Statistics
          </Link>
          <Link to="/admin/chesscom" aria-current={current(onChesscom)}>
            <LineIcon name="users" size={18} />
            Chess.com
          </Link>
          <Link to="/admin/maintenance" aria-current={current(onMaintenance)}>
            <LineIcon name="wrench" size={18} />
            Maintenance
            <i
              className={`adm-dot ${data.site.on ? 'warn' : 'ok'}`}
              role="img"
              aria-label={data.site.on ? 'Site is closed' : 'Site is live'}
            />
          </Link>
          <Link to="/admin/feedback" aria-current={current(onFeedback)}>
            <Icon name="mail" size={18} width={2} />
            Feedback
            {fresh > 0 && <span className="adm-tabcount">{fresh}</span>}
          </Link>
          <Link to="/admin/drills" aria-current={current(onDrills)}>
            <Icon name="target" size={18} width={2} />
            Drills
          </Link>
          <Link to="/admin/news" aria-current={current(onNews)}>
            <Icon name="bell" size={18} width={2} />
            News
          </Link>
        </nav>
        <div className="adm-tools">
          <span className="adm-upd">
            <i aria-hidden="true" />
            Updated {new Intl.DateTimeFormat('en-GB', { timeStyle: 'short' }).format(admin.updatedAt)}
          </span>
          <ModeToggle className="adm-icon mode-btn" toLight="Light theme" toDark="Dark theme" />
          <button
            type="button"
            className="adm-icon"
            aria-label="Reload"
            disabled={admin.reloading}
            onClick={admin.reload}
          >
            <LineIcon name={admin.reloading ? 'spinner' : 'refresh'} size={20} />
          </button>
          <span className="adm-who" title={admin.email}>
            <Initial email={admin.email} />
            <button
              type="button"
              className="adm-icon adm-icon--flat"
              aria-label="Log out"
              onClick={() => void admin.logOut()}
            >
              <LineIcon name="logout" size={18} />
            </button>
          </span>
        </div>
      </header>
      <div className="adm-body">
        {data.site.on && (
          <div className="adm-banner" role="status">
            <div className="adm-wrap">
              <LineIcon name="warning" size={20} />
              <span>
                Maintenance is on. Only allowed people can use the site.{' '}
                {data.site.until ? `Ends: ${formatUntil(data.site.until)}.` : 'No end time set.'}
              </span>
              {onMaintenance ? (
                <button
                  type="button"
                  onClick={() => void admin.act({ action: 'maintenance', on: false, until: null, message: '' })}
                >
                  Turn off
                </button>
              ) : (
                <Link to="/admin/maintenance">Manage</Link>
              )}
            </div>
          </div>
        )}
        <main className="adm-wrap adm-main">
          {onMaintenance ? (
            <Maintenance
              key={`${data.site.until}|${data.site.message}`}
              data={data}
              email={admin.email}
              act={admin.act}
            />
          ) : onChesscom ? (
            <Chesscom list={data.chesscom} />
          ) : onFeedback ? (
            <Feedback onNew={onNew} version={admin.updatedAt} />
          ) : onDrills ? (
            <Drills version={admin.updatedAt} />
          ) : onNews ? (
            <News version={admin.updatedAt} />
          ) : (
            <Dashboard data={data} email={admin.email} />
          )}
        </main>
      </div>
    </div>
  )
}
