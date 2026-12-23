import { useState } from 'react'
import { Initial, LineIcon } from '../../components/LineIcon.tsx'
import { dayOf, queryUsers } from '../../../shared/admin/rules.ts'
import type { AdminUser, UserQuery } from '../../features/admin/types.ts'
import { formatDay, relativeDay } from './format.ts'
import { Pager } from './Pager.tsx'
import './table.css'

const COLUMNS: [keyof AdminUser, string][] = [
  ['email', 'User'],
  ['createdAt', 'Registered'],
  ['lastVisit', 'Last visit'],
  ['streak', 'Streak'],
  ['best', 'Longest'],
  ['reviews', 'Reviews'],
]
const SIZE = 8

export function UsersTable({ users, admin }: { users: AdminUser[]; admin: string }) {
  const [query, setQuery] = useState<UserQuery>({ search: '', sort: 'lastVisit', dir: 'desc', page: 1, size: SIZE })
  const [today] = useState(() => dayOf(Date.now()))
  const { rows, total, page, pages } = queryUsers(users, query)
  const topReviews = Math.max(1, ...users.map((u) => u.reviews))
  const sortBy = (sort: keyof AdminUser) =>
    setQuery((q) => ({
      ...q,
      sort,
      dir: q.sort === sort ? (q.dir === 'asc' ? 'desc' : 'asc') : sort === 'email' ? 'asc' : 'desc',
      page: 1,
    }))
  const arrow = (key: keyof AdminUser) => (query.sort !== key ? '' : query.dir === 'asc' ? '↑' : '↓')
  const active = users.filter((u) => u.lastVisit !== null && dayOf(u.lastVisit) === today).length

  return (
    <section className="adm-card adm-table">
      <div className="adm-head adm-pad">
        <div>
          <h2>Users</h2>
          <p className="adm-muted adm-small">
            {query.search ? `${total} found` : `${total} in total · ${active} active today`}
          </p>
        </div>
        <span className="adm-search">
          <LineIcon name="search" />
          <input
            className="adm-input"
            type="search"
            placeholder="Search by email"
            aria-label="Search by email"
            value={query.search}
            onChange={(e) => setQuery((q) => ({ ...q, search: e.target.value, page: 1 }))}
          />
        </span>
      </div>
      <label className="adm-sort adm-pad">
        Sort by
        <select
          className="adm-input"
          value={query.sort}
          onChange={(e) => {
            const sort = e.target.value as keyof AdminUser
            setQuery((q) => ({ ...q, sort, dir: sort === 'email' ? 'asc' : 'desc', page: 1 }))
          }}
        >
          {COLUMNS.map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <table className="adm-grid adm-users">
        <thead>
          <tr>
            {COLUMNS.map(([key, label]) => (
              <th
                key={key}
                scope="col"
                aria-sort={query.sort === key ? (query.dir === 'asc' ? 'ascending' : 'descending') : undefined}
              >
                <button type="button" onClick={() => sortBy(key)}>
                  {label} <span aria-hidden="true">{arrow(key)}</span>
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((u) => {
            const visit = relativeDay(u.lastVisit, today)
            const you = !!u.email && u.email.toLowerCase() === admin.toLowerCase()
            return (
              <tr key={u.email || u.createdAt}>
                <td data-label="User">
                  <span className="adm-row">
                    <Initial email={u.email} />
                    <span className="adm-who2">
                      <b>{u.email || '—'}</b>
                      {you && <small>Admin · you</small>}
                    </span>
                  </span>
                </td>
                <td data-label="Registered" className="adm-mono">
                  {formatDay(u.createdAt)}
                </td>
                <td data-label="Last visit">
                  <span className={`adm-visit ${visit.tone}`}>
                    <i aria-hidden="true" />
                    {visit.label}
                  </span>
                </td>
                <td data-label="Streak">
                  {u.streak ? (
                    <span className="adm-pill adm-pill--fire">
                      <LineIcon name="flame" size={12} />
                      {u.streak} {u.streak === 1 ? 'day' : 'days'}
                    </span>
                  ) : (
                    <span className="adm-pill">0</span>
                  )}
                </td>
                <td data-label="Longest">{u.best}</td>
                <td data-label="Reviews">
                  <span className="adm-meter">
                    <span aria-hidden="true">
                      <i style={{ width: `${(u.reviews / topReviews) * 100}%` }} />
                    </span>
                    <b>{u.reviews}</b>
                  </span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      {!total && <p className="adm-empty">No one matches this search.</p>}
      <Pager
        page={page}
        pages={pages}
        size={SIZE}
        total={total}
        onPage={(n) => setQuery((q) => ({ ...q, page: n }))}
        hint="click a column to sort"
      />
    </section>
  )
}
