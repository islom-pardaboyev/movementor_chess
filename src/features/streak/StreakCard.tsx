import { MIN_VISIBLE } from '../../../shared/streak/rules.ts'
import { useT } from '../../i18n/index.tsx'
import { useStreak } from './context.ts'
import { Flame } from './Flame.tsx'
import './streak.css'

const CELLS = 14

export function StreakCard() {
  const { t: T } = useT()
  const t = T.ui.streak
  const { streak, best } = useStreak()
  if (!streak) return null
  const lit = streak >= MIN_VISIBLE
  const top = Math.max(best, streak)
  const cells = Math.min(top, CELLS)
  const on = Math.max(1, Math.round((streak / top) * cells))
  return (
    <section className={`card streak-card${lit ? ' lit' : ''}`} aria-labelledby="ac-streak">
      <div className="streak-head">
        <Flame size={46} live={lit} />
        <div>
          <h2 id="ac-streak" className="h num">
            {t.title(streak)}
          </h2>
          <p className="muted">{lit ? t.text : t.start}</p>
        </div>
      </div>
      <div className="streak-record">
        <p className="num">
          <span className="muted">{top > streak ? t.toRecord(top - streak) : t.record}</span>
          <b className="h">
            {top} {t.unit(top)}
          </b>
        </p>
        <div className="streak-cells" aria-hidden="true">
          {Array.from({ length: cells }, (_, i) => (
            <span key={i} className={i < on ? (i === on - 1 ? 'on now' : 'on') : undefined} />
          ))}
        </div>
      </div>
    </section>
  )
}
