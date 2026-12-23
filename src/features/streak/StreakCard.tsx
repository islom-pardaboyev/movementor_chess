import { MIN_VISIBLE } from '../../../shared/streak/rules.ts'
import { useT } from '../../i18n/index.tsx'
import { useStreak } from './context.ts'
import { Flame } from './Flame.tsx'
import { StreakWeek } from './StreakWeek.tsx'
import './streak.css'

export function StreakCard() {
  const { t: T } = useT()
  const t = T.ui.streak
  const { streak, best } = useStreak()
  if (!streak) return null
  const lit = streak >= MIN_VISIBLE
  return (
    <section className={`card streak-card${lit ? ' lit' : ''}`} aria-labelledby="ac-streak">
      <div className="streak-head">
        <Flame size={40} live={lit} />
        <div>
          <h2 id="ac-streak" className="h num">
            {t.title(streak)}
          </h2>
          <p className="muted">{lit ? t.text : t.start}</p>
        </div>
        <span className="streak-best num">
          {t.best}: {best} {t.unit(best)}
        </span>
      </div>
      <StreakWeek streak={streak} />
    </section>
  )
}
