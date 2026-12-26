import { useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { Icon } from '../../components/Icons.tsx'
import { LineIcon } from '../../components/LineIcon.tsx'
import { addDays } from '../../../shared/streak/rules.ts'
import { dayOf } from '../../../shared/admin/rules.ts'
import type { AdminData, UserFilter } from '../../features/admin/types.ts'
import { formatCount } from './format.ts'
import { UsersTable } from './UsersTable.tsx'
import { KIND_ICON, formatWhen, needsReply } from './feedback-labels.ts'
import { useFeedbackList } from '../../features/admin/useFeedbackList.ts'
import './kpi.css'
import './chart.css'

interface CardProps {
  title: string
  value: number
  unit: string
  notes: string[]
  seats?: { total: number; on: number }
  onClick?: () => void
}

function Card({ title, value, unit, notes, seats, onClick }: CardProps) {
  const body = (
    <>
      <span className="adm-muted">{title}</span>
      <span className="adm-kpi-val">
        {formatCount(value)}
        <small>{unit}</small>
      </span>
      {seats && (
        <span className="adm-seats" aria-hidden="true">
          {Array.from({ length: seats.total }, (_, i) => (
            <i key={i} className={i < seats.on ? 'on' : undefined} />
          ))}
        </span>
      )}
      {notes.map((n) => (
        <span key={n} className="adm-kpi-note">
          {n}
        </span>
      ))}
    </>
  )
  return onClick ? (
    <button type="button" onClick={onClick}>
      {body}
    </button>
  ) : (
    <div>{body}</div>
  )
}

const CHARTS = { reviews: 'Reviews', registrations: 'Sign-ups' } as const
const PERIODS = [7, 30] as const
const SEATS = 48
const ROWS = 22
const dayLabel = (day: string) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(Date.parse(day))
const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`

type ActivityProps = Pick<AdminData, 'series'> & { reviewsTotal: number; onDay: (day: string) => void }

function Activity({ series, reviewsTotal, onDay }: ActivityProps) {
  const [metric, setMetric] = useState<keyof typeof CHARTS>('reviews')
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>(30)
  const shown = series.slice(-period)
  const total = shown.reduce((sum, d) => sum + d[metric], 0)
  const unplotted = metric === 'reviews' ? reviewsTotal - series.reduce((sum, d) => sum + d.reviews, 0) : 0
  const per = Math.max(1, Math.ceil(Math.max(...shown.map((d) => d[metric]), 0) / (ROWS * 2)))
  const one = metric === 'reviews' ? 'review' : 'sign-up'
  const mid = shown[Math.floor(shown.length / 2)]
  return (
    <section className="adm-card">
      <div className="adm-head">
        <div>
          <h2>Daily activity</h2>
          <p className="adm-muted adm-small">
            Each square is {per === 1 ? `one ${one}` : `${per} ${one}s`}. {total} in the last {period} days.
          </p>
        </div>
        <div className="adm-controls">
          <div className="adm-switch" role="group" aria-label="Metric">
            {(Object.keys(CHARTS) as (keyof typeof CHARTS)[]).map((key) => (
              <button key={key} type="button" aria-pressed={metric === key} onClick={() => setMetric(key)}>
                {CHARTS[key]}
              </button>
            ))}
          </div>
          <div className="adm-switch" role="group" aria-label="Period">
            {PERIODS.map((p) => (
              <button key={p} type="button" aria-pressed={period === p} onClick={() => setPeriod(p)}>
                {days(p)}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className={`adm-cols${period === 7 ? ' week' : ''}`}>
        {shown.map((d) => {
          const clickable = metric === 'registrations' && d[metric] > 0
          const Column = clickable ? 'button' : 'span'
          const name = `${dayLabel(d.day)}: ${d[metric]} ${CHARTS[metric].toLowerCase()}`
          return (
            <Column
              key={d.day}
              type={clickable ? 'button' : undefined}
              onClick={clickable ? () => onDay(d.day) : undefined}
              role={clickable ? undefined : 'img'}
              aria-label={name}
              data-tip={name}
              className="adm-col"
            >
              <span>
                {Array.from({ length: Math.ceil(d[metric] / per) }, (_, i) => (
                  <i
                    key={i}
                    className={((i % 2) + Math.floor(i / 2)) % 2 ? 'b' : undefined}
                    style={{ '--i': i } as CSSProperties}
                  />
                ))}
              </span>
            </Column>
          )
        })}
      </div>
      <p className="adm-xaxis" aria-hidden="true">
        <span>{shown[0] && dayLabel(shown[0].day)}</span>
        <span>{mid && dayLabel(mid.day)}</span>
        <span>Today</span>
      </p>
      {unplotted > 0 && (
        <p className="adm-info">
          <LineIcon name="info" size={16} />
          {unplotted} of {reviewsTotal} reviews aren&apos;t on the chart: they have no date (imported from an older
          browser cache).
        </p>
      )}
    </section>
  )
}

function Waiting({ version }: { version: number }) {
  const { status, items } = useFeedbackList(undefined, version)
  const waiting = items.filter(needsReply)
  return (
    <section className="adm-card adm-table adm-wait">
      <div className="adm-wait-head">
        <h2>Waiting for you</h2>
        <p className="adm-muted adm-small">
          {status === 'loading'
            ? 'Loading…'
            : status === 'error'
              ? "Couldn't load feedback."
              : waiting.length
                ? `${waiting.length} ${waiting.length === 1 ? 'message' : 'messages'} without a reply`
                : 'Everything is answered.'}
        </p>
      </div>
      {waiting.slice(0, 3).map((f) => (
        <Link key={f.id} className="adm-wait-row" to="/admin/feedback">
          <span className={`adm-kd ${f.kind}`}>
            <Icon name={KIND_ICON[f.kind]} size={19} width={2} />
          </span>
          <span>
            <span>{f.messages[0]?.text}</span>
            <small className="adm-muted">
              {formatWhen(f.createdAt, true)}, {f.page}
            </small>
          </span>
        </Link>
      ))}
      <Link className="adm-wait-all" to="/admin/feedback">
        Open feedback
        <Icon name="arrowRight" size={17} width={2.4} />
      </Link>
    </section>
  )
}

interface DashboardProps {
  data: AdminData
  email: string
  updatedAt: number
  reloading: boolean
  onReload: () => void
  version: number
}

export function Dashboard({ data, email, updatedAt, reloading, onReload, version }: DashboardProps) {
  const t = data.totals
  const perUser = t.users ? (t.reviews / t.users).toFixed(1) : '0'
  const seats = Math.min(t.users, SEATS)
  const [filter, setFilter] = useState<UserFilter | null>(null)
  const show = (by: UserFilter['by'], from: string, to: string, label: string) => {
    setFilter({ by, from, to, label })
    requestAnimationFrame(() => document.getElementById('adm-users')?.scrollIntoView({ behavior: 'smooth' }))
  }
  const showLast = (by: UserFilter['by'], n: number, label: string) => {
    const today = dayOf(Date.now())
    show(by, addDays(today, 1 - n), today, label)
  }
  return (
    <>
      <div className="adm-head adm-title">
        <div>
          <h1>Statistics</h1>
          <p className="adm-muted">Registered users only. Guests aren&apos;t counted.</p>
        </div>
        <button type="button" className="adm-btn adm-btn--quiet" disabled={reloading} onClick={onReload}>
          <LineIcon name={reloading ? 'spinner' : 'refresh'} size={18} />
          {reloading
            ? 'Updating…'
            : `Updated ${new Intl.DateTimeFormat('en-GB', { timeStyle: 'short' }).format(updatedAt)}`}
        </button>
      </div>
      <section className="adm-card adm-kpis" aria-label="Totals">
        <Card title="Total users" value={t.users} unit={`+${t.registered.day} today`} notes={['all with an account']} />
        <Card
          title="Active today"
          value={t.visited.day}
          unit={`of ${formatCount(t.users)}`}
          seats={{ total: seats, on: t.users ? Math.ceil((t.visited.day / t.users) * seats) : 0 }}
          notes={[`${t.visited.week} in 7 days, ${t.visited.month} in 30`]}
          onClick={() => showLast('lastVisit', 1, 'Today')}
        />
        <Card
          title="New sign-ups"
          value={t.registered.week}
          unit="this week"
          notes={[`${t.registered.month} in 30 days, ${t.registered.day} today`]}
          onClick={() =>
            t.registered.week ? showLast('createdAt', 7, 'Last 7 days') : showLast('createdAt', 30, 'Last 30 days')
          }
        />
        <Card
          title="Active streaks"
          value={t.activeStreaks}
          unit={t.activeStreaks === 1 ? 'user' : 'users'}
          notes={[`Longest: ${days(t.longestStreak)}`, `Sum: ${days(t.streakSum)}`]}
        />
        <Card title="Reviews" value={t.reviews} unit="total" notes={[`Today ${t.reviewsToday}, per user ${perUser}`]} />
      </section>
      <div className="adm-duo">
        <Activity
          series={data.series}
          reviewsTotal={t.reviews}
          onDay={(day) => show('createdAt', day, day, dayLabel(day))}
        />
        <Waiting version={version} />
      </div>
      {filter && (
        <div className="adm-switch adm-joined" role="group" aria-label="Period of listed users">
          {(
            [
              [1, 'Today'],
              [7, 'Last 7 days'],
              [30, 'Last 30 days'],
            ] as const
          ).map(([n, label]) => (
            <button
              key={n}
              type="button"
              aria-pressed={filter.label === label}
              onClick={() => showLast(filter.by, n, label)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <UsersTable
        key={filter ? `${filter.by}-${filter.from}-${filter.to}` : 'all'}
        users={data.users}
        admin={email}
        filter={filter}
        onClear={() => setFilter(null)}
      />
    </>
  )
}
