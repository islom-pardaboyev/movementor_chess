import { useEffect } from 'react'
import { useT } from '../../i18n/index.tsx'
import { Icon } from '../../components/Icons.tsx'
import { Flame } from './Flame.tsx'
import './streak.css'

const SPARKS = [0, 1, 2, 3, 4, 5]

export function StreakToast({ days, onClose }: { days: number; onClose: () => void }) {
  const { t: T } = useT()
  const t = T.ui.streak

  useEffect(() => {
    const id = setTimeout(onClose, 6000)
    return () => clearTimeout(id)
  }, [onClose])

  return (
    <div className="streak-toast" role="status">
      <div className="streak-fire">
        <Flame size={56} live />
        {SPARKS.map((i) => (
          <span key={i} className={`spark s${i}`} aria-hidden="true" />
        ))}
      </div>
      <div>
        <b className="h">{t.title(days)}</b>
        <p>{t.text}</p>
      </div>
      <button type="button" className="streak-close" aria-label={t.close} onClick={onClose}>
        <Icon name="close" size={16} />
      </button>
    </div>
  )
}
