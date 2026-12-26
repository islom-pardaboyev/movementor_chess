import { Fragment, useState, type CSSProperties } from 'react'
import { addDays } from '../../../shared/streak/rules.ts'
import { Initial, LineIcon } from '../../components/LineIcon.tsx'
import { dayOf, queryUsers, usersBetween } from '../../../shared/admin/rules.ts'
import type { AdminUser, UserFilter, UserQuery } from '../../features/admin/types.ts'
import { formatDay, relativeDay } from './format.ts'
import { Pager } from './Pager.tsx'
import './table.css'

type SortKey = UserQuery['sort']

const COLUMNS: [SortKey, string][] = [
  ['email', 'User'],
  ['createdAt', 'Registered'],
  ['lastVisit', 'Last visit'],
  ['streak', 'Streak'],
  ['best', 'Longest'],
  ['today', 'Today'],
  ['yesterday', 'Yesterday'],
  ['week', '7 days'],
  ['reviews', 'Reviews'],
]
const SIZE = 8

interface Props {
  users: AdminUser[]
  admin: string
  filter: UserFilter | null
  onClear: () => void
}

export function UsersTable({ users, admin, filter, onClear }: Props) {
  const [query, setQuery] = useState<UserQuery>({
    search: '',
    sort: filter?.by ?? 'lastVisit',
    dir: 'desc',
    page: 1,
    size: SIZE,
  })
  const [open, setOpen] = useState<string | null>(null)
  const [today] = useState(() => dayOf(Date.now()))
  const listed = filter ? usersBetween(users, filter.by, filter.from, filter.to) : users
  const fresh = filter?.by === 'createdAt'
  const { rows, total, page, pages } = queryUsers(listed, query)
  const topReviews = Math.max(1, ...users.map((u) => u.reviews))
  const sortBy = (sort: SortKey) =>
    setQuery((q) => ({
      ...q,
      sort,
      dir: q.sort === sort ? (q.dir === 'asc' ? 'desc' : 'asc') : sort === 'email' ? 'asc' : 'desc',
      page: 1,
    }))
  const arrow = (key: SortKey) => (query.sort !== key ? '' : query.dir === 'asc' ? '↑' : '↓')
  const active = users.filter((u) => u.lastVisit !== null && dayOf(u.lastVisit) === today).length

  return (
    <section className="adm-card adm-table" id="adm-users">
      <div className="adm-head adm-pad">
        <div>
          <h2>{filter ? `${fresh ? 'New' : 'Active'} users · ${filter.label}` : 'Users'}</h2>
          <p className="adm-muted adm-small">
            {query.search
              ? `${total} found`
              : filter
                ? `${total} ${fresh ? 'signed up' : 'active'}`
                : `${total} in total · ${active} active today`}
          </p>
        </div>
        {filter && (
          <button type="button" className="adm-btn adm-btn--quiet adm-btn--sm" onClick={onClear}>
            Show all users
          </button>
        )}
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
            const sort = e.target.value as SortKey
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
      <div className="adm-scroll">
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
              const id = u.email || String(u.createdAt)
              const isOpen = open === id
              return (
                <Fragment key={id}>
                  <tr className="adm-user" onClick={() => setOpen(isOpen ? null : id)}>
                    <td data-label="User">
                      <button type="button" className="adm-row adm-open" aria-expanded={isOpen}>
                        <Initial email={u.email} />
                        <span className="adm-who2">
                          <b>{u.email || '—'}</b>
                          {you && <small>Admin · you</small>}
                        </span>
                      </button>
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
                          {u.streak} {u.streak === 1 ? 'day' : 'days'}
                        </span>
                      ) : (
                        <span className="adm-muted">0</span>
                      )}
                    </td>
                    <td data-label="Longest">{u.best}</td>
                    <td data-label="Today">{u.today}</td>
                    <td data-label="Yesterday">{u.yesterday}</td>
                    <td data-label="7 days">{u.week}</td>
                    <td data-label="Reviews">
                      <span className="adm-meter">
                        <span aria-hidden="true">
                          <i style={{ width: `${(u.reviews / topReviews) * 100}%` }} />
                        </span>
                        <b>{u.reviews}</b>
                      </span>
                    </td>
                  </tr>
                  {isOpen && (
                    <tr className="adm-days">
                      <td colSpan={COLUMNS.length}>
                        <p className="adm-muted adm-small">
                          Reviews by day, last 30 days. A re-analysed game counts on its latest date.
                        </p>
                        <ul>
                          {Array.from({ length: 30 }, (_, i) => {
                            const day = addDays(today, i - 29)
                            const count = u.days.find((d) => d.day === day)?.count ?? 0
                            return (
                              <li
                                key={day}
                                title={`${day}: ${count}`}
                                aria-label={`${day}: ${count}`}
                                style={{ '--level': `${Math.min(100, 46 + count * 14)}%` } as CSSProperties}
                                className={count ? 'on' : undefined}
                              >
                                {count || ''}
                              </li>
                            )
                          })}
                        </ul>
                      </td>
                    </tr>
                  )}
                </Fragment>
              )
            })}
          </tbody>
        </table>
      </div>
      {!total && (
        <p className="adm-empty">{query.search ? 'No one matches this search.' : 'No users in this period.'}</p>
      )}
      <Pager
        page={page}
        pages={pages}
        size={SIZE}
        total={total}
        onPage={(n) => setQuery((q) => ({ ...q, page: n }))}
        hint="click a user for daily reviews"
      />
    </section>
  )
}
