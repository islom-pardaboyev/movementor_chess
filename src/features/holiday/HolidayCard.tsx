import { Icon } from '../../components/Icons.tsx'
import { useT } from '../../i18n/index.tsx'
import { holidayFor } from './rule.ts'
import { closeNote, useClosedNote } from './store.ts'
import './holiday.css'

const BULBS = [
  [24, 13, 'hd-red'],
  [52, 8, 'hd-b2 hd-blue'],
  [80, 5, 'hd-b3 hd-flame'],
  [106, 8, 'hd-green'],
  [132, 12, 'hd-b2 hd-red'],
  [158, 8, 'hd-b3 hd-blue'],
  [185, 5, 'hd-flame'],
] as const

export function HolidayCard() {
  const { t: T } = useT()
  const closed = useClosedNote()
  const holiday = holidayFor()
  if (!holiday || closed === holiday.id) return null
  return (
    <div className="hd-note" role="status">
      <svg className="hd-garland" width="210" height="24" viewBox="0 0 210 24" aria-hidden="true">
        <path className="hd-wire" d="M0 3Q26 17 52 5T105 5T158 5T210 3" />
        {BULBS.map(([x, y, tone]) => (
          <circle key={x} className={`hd-bulb ${tone}`} cx={x} cy={y} r="4" />
        ))}
      </svg>
      <div>
        <b>{T.ui.holiday[holiday.kind]}</b>
        <small>{T.ui.holiday.wish}</small>
      </div>
      <button type="button" className="hd-close" aria-label={T.ui.holiday.close} onClick={() => closeNote(holiday.id)}>
        <Icon name="close" size={15} />
      </button>
    </div>
  )
}
