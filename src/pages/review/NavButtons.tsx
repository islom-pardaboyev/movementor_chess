import { Icon } from '../../components/Icons.tsx'
import { useT } from '../../i18n/index.tsx'

interface Props {
  atStart: boolean
  atEnd: boolean
  atLast: boolean
  onFirst: () => void
  onPrev: () => void
  onNext: () => void
  onLast: () => void
}

export function NavButtons({ atStart, atEnd, atLast, onFirst, onPrev, onNext, onLast }: Props) {
  const { t: T } = useT()
  const t = T.review
  const u = T.ui.review
  return (
    <div className="rv-nav" role="group" aria-label={u.nav}>
      <button type="button" aria-label={t.first} title={t.first} onClick={() => onFirst()} disabled={atStart}>
        <Icon name="first" size={20} width={2.6} />
      </button>
      <button type="button" aria-label={t.prev} title={t.prev} onClick={() => onPrev()} disabled={atStart}>
        <Icon name="back" size={20} width={2.6} />
      </button>
      <button type="button" className="go" aria-label={t.next} title={t.next} onClick={() => onNext()} disabled={atEnd}>
        <Icon name="next" size={22} width={2.8} />
      </button>
      <button type="button" aria-label={t.last} title={t.last} onClick={() => onLast()} disabled={atLast}>
        <Icon name="last" size={20} width={2.6} />
      </button>
    </div>
  )
}
