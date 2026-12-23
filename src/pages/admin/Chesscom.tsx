import { useState } from 'react'
import { Initial, LineIcon } from '../../components/LineIcon.tsx'
import { dayOf } from '../../../shared/admin/rules.ts'
import type { AdminData } from '../../features/admin/types.ts'
import { formatDay, relativeDay } from './format.ts'
import { Pager } from './Pager.tsx'
import './kpi.css'
import './table.css'
import './chesscom.css'

const SIZE = 10
const SORTS = { reviews: 'Most reviewed', recent: 'Recent', name: 'A–Z' } as const
type Sort = keyof typeof SORTS

const order: Record<Sort, (a: AdminData['chesscom'][number], b: AdminData['chesscom'][number]) => number> = {
  reviews: (a, b) => b.reviews - a.reviews || a.username.localeCompare(b.username),
  recent: (a, b) => (b.lastReview ?? 0) - (a.lastReview ?? 0) || b.reviews - a.reviews,
  name: (a, b) => a.username.localeCompare(b.username),
}

export function Chesscom({ list }: { list: AdminData['chesscom'] }) {
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<Sort>('reviews')
  const [open, setOpen] = useState<string | null>(null)
  const [current, setPage] = useState(1)
  const [today] = useState(() => dayOf(Date.now()))
  const needle = search.trim().toLowerCase()
  const found = list.filter((c) => c.username.includes(needle)).sort(order[sort])
  const pages = Math.max(1, Math.ceil(found.length / SIZE))
  const page = Math.min(current, pages)
  const top = list.reduce((best, c) => (c.reviews > (best?.reviews ?? 0) ? c : best), list[0])
  const reviews = list.reduce((sum, c) => sum + c.reviews, 0)
  const undated = list.filter((c) => c.lastReview === null).length
  const topReviews = Math.max(1, ...list.map((c) => c.reviews))

  return (
    <>
      <div>
        <h1>Chess.com usernames</h1>
        <p className="adm-muted">
          Whose games were reviewed, how often, and by whom. Uploaded PGN files have no username.
        </p>
      </div>
      <div className="adm-stats adm-stats--4">
        <div className="adm-card adm-stat">
          <span className="adm-stat-title">Usernames</span>
          <span className="adm-stat-val">
            <b>{list.length}</b>
          </span>
        </div>
        <div className="adm-card adm-stat">
          <span className="adm-stat-title">Reviews with a username</span>
          <span className="adm-stat-val">
            <b>{reviews}</b>
          </span>
        </div>
        <div className="adm-card adm-stat">
          <span className="adm-stat-title">Most reviewed</span>
          <span className="adm-stat-val">
            {top ? (
              <>
                <b className="adm-name">{top.username}</b>
                <span className="adm-unit">{top.reviews} reviews</span>
              </>
            ) : (
              <b>—</b>
            )}
          </span>
        </div>
        <div className="adm-card adm-stat">
          <span className="adm-stat-title">Without a date</span>
          <span className="adm-stat-val">
            <b>{undated}</b>
            <span className="adm-unit">usernames, older imports</span>
          </span>
        </div>
      </div>
      <section className="adm-card adm-table">
        <div className="adm-head adm-pad">
          <div className="adm-switch" role="group" aria-label="Sort">
            {(Object.keys(SORTS) as Sort[]).map((key) => (
              <button key={key} type="button" aria-pressed={sort === key} onClick={() => setSort(key)}>
                {SORTS[key]}
              </button>
            ))}
          </div>
          <span className="adm-search">
            <LineIcon name="search" />
            <input
              className="adm-input"
              type="search"
              placeholder="Search by username"
              aria-label="Search by username"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
            />
          </span>
        </div>
        <div className="adm-grid adm-cc" role="table" aria-label="Chess.com usernames">
          <div className="adm-cc-row adm-cc-head" role="row">
            <span role="columnheader">Username</span>
            <span role="columnheader">Reviews</span>
            <span role="columnheader">Reviewed by</span>
            <span role="columnheader">Last review</span>
            <span />
          </div>
          {found.slice((page - 1) * SIZE, page * SIZE).map((c) => {
            const last = relativeDay(c.lastReview, today)
            const isOpen = open === c.username
            return (
              <div key={c.username} className={`adm-cc-item${isOpen ? ' open' : ''}`} role="rowgroup">
                <button
                  type="button"
                  className="adm-cc-row"
                  role="row"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : c.username)}
                >
                  <span className="adm-row adm-name" role="cell">
                    <Initial email={c.username} className="sq" />
                    {c.username}
                  </span>
                  <span className="adm-meter" role="cell">
                    <span aria-hidden="true">
                      <i style={{ width: `${(c.reviews / topReviews) * 100}%` }} />
                    </span>
                    <b>{c.reviews}</b>
                  </span>
                  <span className="adm-row" role="cell">
                    {c.by[0] && (
                      <>
                        <Initial email={c.by[0].email} className="sm" />
                        {c.by[0].email || '—'}
                        {c.by.length > 1 && <span className="adm-muted">+{c.by.length - 1}</span>}
                      </>
                    )}
                  </span>
                  <span className={`adm-last ${last.tone}`} role="cell">
                    {last.label}
                  </span>
                  <span className="adm-chev" aria-hidden="true">
                    <LineIcon name="chevron" size={18} />
                  </span>
                </button>
                {isOpen && (
                  <dl className="adm-detail">
                    <div>
                      <dt>Reviewers</dt>
                      <dd>
                        {c.by.map((b) => (
                          <span key={b.email}>
                            {b.email || '—'} <span className="adm-muted">× {b.count}</span>
                          </span>
                        ))}
                      </dd>
                    </div>
                    <div>
                      <dt>Profile</dt>
                      <dd>
                        <a
                          href={`https://www.chess.com/member/${encodeURIComponent(c.username)}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          chess.com/member/{c.username} <LineIcon name="external" size={13} />
                        </a>
                      </dd>
                    </div>
                    <div>
                      <dt>Last review date</dt>
                      <dd>{c.lastReview === null ? 'Not recorded' : formatDay(c.lastReview)}</dd>
                    </div>
                  </dl>
                )}
              </div>
            )
          })}
        </div>
        {!found.length && <p className="adm-empty">{needle ? 'No username matches.' : 'No reviews yet.'}</p>}
        <Pager
          page={page}
          pages={pages}
          size={SIZE}
          total={found.length}
          noun=" usernames"
          hint="click a row for details"
          onPage={setPage}
        />
      </section>
    </>
  )
}
