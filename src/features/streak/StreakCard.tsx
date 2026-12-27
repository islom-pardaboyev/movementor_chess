import { useState } from 'react'
import { MIN_VISIBLE } from '../../../shared/streak/rules.ts'
import { Icon } from '../../components/Icons.tsx'
import { useT } from '../../i18n/index.tsx'
import { useStreak } from './context.ts'
import { Flame } from './Flame.tsx'
import './streak.css'

export function StreakCard({ bare = false }: { bare?: boolean }) {
  const { t: T } = useT()
  const t = T.ui.streak
  const { streak, best } = useStreak()
  const [today] = useState(() => new Date().getDay())
  if (!streak) return null
  const lit = streak >= MIN_VISIBLE
  const top = Math.max(best, streak)
  const body = (
    <>
      <div className="streak-head">
        <Flame size={46} live={lit} />
        <div>
          {bare ? (
            <p className="streak-title h num">
              {streak} {t.unit(streak)}
            </p>
          ) : (
            <h2 id="ac-streak" className="h num">
              {t.title(streak)}
            </h2>
          )}
          <p className="muted">
            {!bare ? (lit ? t.text : t.start) : top > streak ? t.toRecord(top - streak) : t.record}
          </p>
        </div>
      </div>
      <ol className="streak-days">
        {t.weekdays.map((_, i) => {
          const ago = 6 - i
          const day = t.weekdays[(today - ago + 7) % 7]
          const done = ago < streak
          return (
            <li
              key={day}
              className={`${done ? 'done' : ''}${ago === 0 ? ' today' : ''}`}
              aria-current={ago === 0 ? 'date' : undefined}
            >
              {day}
              <i>{done && <Icon name="check" size={18} width={3} />}</i>
            </li>
          )
        })}
      </ol>
      <p className="streak-best num">
        <span className="muted">{t.best}:</span>{' '}
        <b className="h">
          {top} {t.unit(top)}
        </b>
      </p>
    </>
  )
  if (bare) return <div className={`streak-card bare${lit ? ' lit' : ''}`}>{body}</div>
  return (
    <section className={`card streak-card${lit ? ' lit' : ''}`} aria-labelledby="ac-streak">
      {body}
    </section>
  )
}
