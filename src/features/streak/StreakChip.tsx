import { Link } from 'react-router'
import { MIN_VISIBLE } from '../../../shared/streak/rules.ts'
import { useT } from '../../i18n/index.tsx'
import { useStreak } from './context.ts'
import { Flame } from './Flame.tsx'
import { Odometer } from '../../motion/Odometer.tsx'
import './streak.css'

export function StreakChip() {
  const { t: T } = useT()
  const { streak, best } = useStreak()
  if (streak < MIN_VISIBLE) return null
  const label = T.ui.streak.title(streak)
  return (
    <Link to="/train/mistakes" className="streak-chip" title={label} aria-label={label}>
      <Flame size={22} />
      <span>
        <span className="num">
          <Odometer id="streak" value={streak} />
          <span className="streak-chip-u"> {T.ui.streak.unit(streak)}</span>
        </span>
        {best > 0 && (
          <span className="streak-chip-sub">
            {T.ui.streak.best}: {best}
          </span>
        )}
      </span>
    </Link>
  )
}
