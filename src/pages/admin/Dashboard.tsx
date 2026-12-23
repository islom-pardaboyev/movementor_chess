import { useState, type CSSProperties } from 'react'
import { LineIcon } from '../../components/LineIcon.tsx'
import { addDays } from '../../../shared/streak/rules.ts'
import { dayOf } from '../../../shared/admin/rules.ts'
import type { AdminData, UserFilter } from '../../features/admin/types.ts'
import { formatCount } from './format.ts'
import { UsersTable } from './UsersTable.tsx'
import './kpi.css'
import './chart.css'

type Tone = 'green' | 'yellow' | 'blue' | 'orange' | 'teal'

interface CardProps {
  tone: Tone
  title: string
  value: number | string
  unit?: string
  notes: string[]
  onClick?: () => void
}

function Card({ tone, title, value, unit, notes, onClick }: CardProps) {
  const body = (
    <>
      <span className="adm-stat-title">
        <i className={`adm-sq ${tone}`} aria-hidden="true" />
        {title}
      </span>
      <span className="adm-stat-val">
        <b>{typeof value === 'number' ? formatCount(value) : value}</b>
        {unit && <span className="adm-unit">{unit}</span>}
      </span>
      <span className="adm-notes">
        {notes.map((n) => (
          <span key={n}>{n}</span>
        ))}
      </span>
    </>
  )
  return onClick ? (
    <button type="button" className="adm-card adm-stat adm-stat--link" onClick={onClick}>
      {body}
    </button>
  ) : (
    <div className="adm-card adm-stat">{body}</div>
  )
}

const CHARTS = { reviews: 'Reviews', registrations: 'Sign-ups' } as const
const PERIODS = [7, 30] as const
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
  const top = Math.max(2, ...shown.map((d) => d[metric]))
  const max = top % 2 ? top + 1 : top
  const mid = shown[Math.floor(shown.length / 2)]
  return (
    <section className="adm-card">
      <div className="adm-head">
        <div>
          <h2>Daily activity</h2>
          <p className="adm-muted adm-small">
            {total} {CHARTS[metric].toLowerCase()} in the last {period} days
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
      <div className="adm-chart">
        <div className="adm-yaxis" aria-hidden="true">
          <span>{max}</span>
          <span>{max / 2}</span>
          <span>0</span>
        </div>
        <div className="adm-plot">
          {shown.map((d) => {
            const clickable = metric === 'registrations' && d[metric] > 0
            const Column = clickable ? 'button' : 'span'
            return (
              <Column
                key={d.day}
                type={clickable ? 'button' : undefined}
                onClick={clickable ? () => onDay(d.day) : undefined}
                className={`adm-col${d[metric] ? '' : ' zero'}`}
                style={{ '--h': `${(d[metric] / max) * 100}%` } as CSSProperties}
                title={`${dayLabel(d.day)}: ${d[metric]}`}
                role={clickable ? undefined : 'img'}
                aria-label={`${dayLabel(d.day)}: ${d[metric]} ${CHARTS[metric].toLowerCase()}`}
              >
                {d[metric] > 0 && <em>{d[metric]}</em>}
                <i />
              </Column>
            )
          })}
        </div>
        <div className="adm-xaxis adm-muted" aria-hidden="true">
          <span>{shown[0] && dayLabel(shown[0].day)}</span>
          <span>{mid && dayLabel(mid.day)}</span>
          <span>Today</span>
        </div>
      </div>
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

export function Dashboard({ data, email }: { data: AdminData; email: string }) {
  const t = data.totals
  const perUser = t.users ? (t.reviews / t.users).toFixed(1) : '0'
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
      <div>
        <h1>Dashboard</h1>
        <p className="adm-muted">Registered users only. Guests aren&apos;t counted.</p>
      </div>
      <div className="adm-stats">
        <Card
          tone="green"
          title="Total users"
          value={t.users}
          notes={[`+${t.registered.day} today`, 'all with an account']}
        />
        <Card
          tone="yellow"
          title="Active today"
          value={t.visited.day}
          unit={`of ${formatCount(t.users)}`}
          notes={[`7 days: ${t.visited.week}`, `30 days: ${t.visited.month}`, 'Click to see who']}
          onClick={() => showLast('lastVisit', 1, 'Today')}
        />
        <Card
          tone="blue"
          title="New sign-ups"
          value={t.registered.day}
          unit="today"
          notes={[`7 days: ${t.registered.week}`, `30 days: ${t.registered.month}`, 'Click to see who']}
          onClick={() =>
            t.registered.day
              ? showLast('createdAt', 1, 'Today')
              : t.registered.week
                ? showLast('createdAt', 7, 'Last 7 days')
                : showLast('createdAt', 30, 'Last 30 days')
          }
        />
        <Card
          tone="orange"
          title="Active streaks"
          value={t.activeStreaks}
          unit={t.activeStreaks === 1 ? 'user' : 'users'}
          notes={[`Longest: ${days(t.longestStreak)}`, `Sum: ${days(t.streakSum)}`]}
        />
        <Card
          tone="teal"
          title="Reviews"
          value={t.reviews}
          unit="total"
          notes={[`Today: ${t.reviewsToday}`, `Per user: ${perUser}`]}
        />
      </div>
      <Activity
        series={data.series}
        reviewsTotal={t.reviews}
        onDay={(day) => show('createdAt', day, day, dayLabel(day))}
      />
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
