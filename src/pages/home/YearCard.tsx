import { Link } from 'react-router'
import { Icon } from '../../components/Icons.tsx'
import { WRAPPED_PATH } from '../../features/wrapped/config.ts'
import { useT } from '../../i18n/index.tsx'

const SQUARES = Array.from({ length: 16 }, (_, i) => {
  const row = Math.floor(i / 4)
  return { right: ((i % 4) * 2 + (row % 2)) * 42.5, top: row * 42.5, delay: (i % 4) + row * 0.2 }
})

export function YearCard() {
  const { t: T } = useT()
  const t = T.ui.home
  return (
    <section className="card hu-year rise d4" aria-labelledby="hu-year">
      {SQUARES.map((s) => (
        <i
          key={`${s.right}-${s.top}`}
          aria-hidden="true"
          style={{ right: s.right, top: s.top, animationDelay: `-${s.delay}s` }}
        />
      ))}
      <div>
        <h2 id="hu-year" className="h">
          {t.wrappedTitle}
        </h2>
        <p className="muted">{t.wrappedText}</p>
        <Link to={WRAPPED_PATH} className="hu-link h">
          {t.wrappedOpen}
          <Icon name="arrowRight" size={18} />
        </Link>
      </div>
    </section>
  )
}
