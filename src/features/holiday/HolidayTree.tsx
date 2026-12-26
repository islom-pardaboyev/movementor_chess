import { useT } from '../../i18n/index.tsx'
import { toggleSide, useSideMini } from '../sidebar/store.ts'
import { usePhone } from '../sidebar/usePhone.ts'
import { holidayFor } from './rule.ts'
import { openNote } from './store.ts'
import './holiday.css'

export function HolidayTree() {
  const { t: T } = useT()
  const mini = useSideMini()
  const phone = usePhone()
  const holiday = holidayFor()
  if (!holiday) return null
  const title = T.ui.holiday[holiday.kind]
  const show = () => {
    if (mini) toggleSide()
    openNote()
  }
  const tree = (
    <svg width="24" height="30" viewBox="0 0 24 30" aria-hidden="true">
      <path className="hd-trunk" d="M10.5 25h3v4h-3z" />
      <path className="hd-low" d="M12 13l9 12.5H3z" />
      <path className="hd-mid" d="M12 8.5 19.5 19h-15z" />
      <path className="hd-top" d="M12 4l5.5 8.500h-11z" />
      <path
        className="hd-star"
        d="M12 .5l1.2 2.600 2.8.300-2.100 1.900.600 2.800L12 6.700 9.500 8.100l.600-2.800L8 3.400l2.800-.300z"
      />
      <circle className="hd-bulb hd-red" cx="10.5" cy="11" r="1.3" />
      <circle className="hd-bulb hd-b2 hd-ivory" cx="14.5" cy="16" r="1.4" />
      <circle className="hd-bulb hd-b3 hd-blue" cx="8.5" cy="17.5" r="1.4" />
      <circle className="hd-bulb hd-red" cx="16.5" cy="23" r="1.5" />
      <circle className="hd-bulb hd-b2 hd-gold" cx="10.5" cy="22.8" r="1.5" />
    </svg>
  )
  if (phone)
    return (
      <span className="hd-tree" aria-hidden="true">
        {tree}
      </span>
    )
  return (
    <button
      type="button"
      className="hd-tree"
      aria-label={`${title}. ${T.ui.holiday.show}`}
      title={title}
      onClick={show}
    >
      {tree}
    </button>
  )
}
