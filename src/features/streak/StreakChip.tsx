import { Link } from 'react-router'
import { MIN_VISIBLE } from '../../../shared/streak/rules.ts'
import { useT } from '../../i18n/index.tsx'
import { useStreak } from './context.ts'
import { Flame } from './Flame.tsx'
import { Odometer } from '../../motion/Odometer.tsx'
import './streak.css'

const GOAL = 7

export function StreakChip() {
  const { t: T } = useT()
  const { streak } = useStreak()
  if (streak < MIN_VISIBLE) return null
  const label = T.ui.streak.card(streak)
  const done = Math.min(streak, GOAL)
  return (
    <Link to="/train/mistakes" className="streak-chip" title={label} aria-label={label}>
      <span className="streak-chip-top">
        <Flame size={20} live />
        <span className="streak-chip-t">{label}</span>
        <span className="streak-chip-n num">
          <Odometer id="streak" value={streak} />
        </span>
        {done < GOAL && <span className="streak-chip-left">{T.ui.streak.toGo(GOAL - done)}</span>}
      </span>
      <span className="streak-segs" aria-hidden="true">
        {Array.from({ length: GOAL }, (_, i) => (
          <i key={i} className={`${i < done ? 'on' : ''}${i === done - 1 ? ' now' : ''}`} />
        ))}
      </span>
    </Link>
  )
}
