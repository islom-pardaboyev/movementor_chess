import { useState } from 'react'
import { LineIcon } from '../../components/LineIcon.tsx'
import { dayOf } from '../../../shared/admin/rules.ts'
import type { AdminData } from '../../features/admin/types.ts'
import { relativeDay } from './format.ts'
import { Pager } from './Pager.tsx'
import './kpi.css'
import './table.css'
import './chesscom.css'

const SIZE = 10
const SORTS = { reviews: 'Most reviewed', recent: 'Recent', name: 'A to Z' } as const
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
      <section className="adm-card adm-kpis adm-kpis--3" aria-label="Totals">
        <div>
          <span className="adm-muted">Usernames</span>
          <span className="adm-kpi-val">{list.length}</span>
          <span className="adm-kpi-note">{undated} without a date, older imports</span>
        </div>
        <div>
          <span className="adm-muted">Reviews with a username</span>
          <span className="adm-kpi-val">{reviews}</span>
          <span className="adm-kpi-note">the rest came from PGN files</span>
        </div>
        <div>
          <span className="adm-muted">Most reviewed</span>
          <span className="adm-kpi-val">{top?.username ?? '—'}</span>
          <span className="adm-kpi-note">{top ? `${top.reviews} reviews` : 'No reviews yet'}</span>
        </div>
      </section>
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
              placeholder="Search a username"
              aria-label="Search by username"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
            />
          </span>
        </div>
        <ul className="adm-cc">
          {found.slice((page - 1) * SIZE, page * SIZE).map((c, i) => {
            const isOpen = open === c.username
            return (
              <li key={c.username} className={isOpen ? 'open' : undefined}>
                <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : c.username)}>
                  <span className="adm-muted">{(page - 1) * SIZE + i + 1}</span>
                  <b>{c.username}</b>
                  <span className="adm-bar" aria-hidden="true">
                    <i style={{ width: `${(c.reviews / topReviews) * 100}%` }} />
                  </span>
                  <b>{c.reviews}</b>
                  <span className="adm-muted">{relativeDay(c.lastReview, today).label}</span>
                  <span className="adm-chev" aria-hidden="true">
                    <LineIcon name="chevron" size={18} />
                  </span>
                </button>
                {isOpen && (
                  <div className="adm-cc-detail">
                    <span className="adm-muted">Reviewed by</span>
                    {c.by.map((b) => (
                      <span key={b.email} className="adm-cc-chip">
                        {b.email || '—'}
                        {c.by.length > 1 && <span className="adm-muted"> × {b.count}</span>}
                      </span>
                    ))}
                    <a
                      href={`https://www.chess.com/member/${encodeURIComponent(c.username)}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      chess.com profile <LineIcon name="external" size={13} />
                    </a>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
        {!found.length && <p className="adm-empty">{needle ? 'No username matches.' : 'No reviews yet.'}</p>}
        <Pager page={page} pages={pages} size={SIZE} total={found.length} noun=" usernames" onPage={setPage} />
      </section>
    </>
  )
}
