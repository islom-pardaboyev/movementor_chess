import { addDays, localDay } from '../../../shared/streak/rules.ts'
import { useT } from '../../i18n/index.tsx'
import { Flame } from './Flame.tsx'
import './streak.css'

const WEEK = [-6, -5, -4, -3, -2, -1, 0]

export function StreakWeek({ streak }: { streak: number }) {
  const { t: T } = useT()
  const today = localDay()
  return (
    <ol className="streak-week">
      {WEEK.map((offset) => {
        const on = -offset < streak
        const date = addDays(today, offset)
        return (
          <li key={date} className={`${on ? 'on' : ''}${offset === 0 ? ' today' : ''}`}>
            <span>{T.ui.streak.weekdays[new Date(`${date}T00:00:00Z`).getUTCDay()]}</span>
            <i aria-hidden="true">{on ? <Flame size={18} /> : null}</i>
            <span className="sr-only">
              {date}: {on ? '✓' : '—'}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
