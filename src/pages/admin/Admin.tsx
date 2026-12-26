import './admin.css'
import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { LineIcon } from '../../components/LineIcon.tsx'
import { Loader } from '../../components/Loader.tsx'
import { useAdmin } from '../../features/admin/useAdmin.ts'
import { NotFound } from '../NotFound.tsx'
import { AdminLogin } from './AdminLogin.tsx'
import { Chesscom } from './Chesscom.tsx'
import { Dashboard } from './Dashboard.tsx'
import { Drills } from './Drills.tsx'
import { Feedback } from './Feedback.tsx'
import { Maintenance } from './Maintenance.tsx'
import { News } from './News.tsx'
import { Rail } from './Rail.tsx'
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
  return (
    <div className="adm adm-shell">
      <Rail
        fresh={fresh}
        closed={data.site.on}
        updatedAt={admin.updatedAt}
        email={admin.email}
        reloading={admin.reloading}
        onReload={admin.reload}
        onLogOut={() => void admin.logOut()}
      />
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
            <Dashboard
              data={data}
              email={admin.email}
              updatedAt={admin.updatedAt}
              reloading={admin.reloading}
              onReload={admin.reload}
              version={admin.updatedAt}
            />
          )}
        </main>
      </div>
    </div>
  )
}
