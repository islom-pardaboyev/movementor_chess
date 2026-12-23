import type { Quality } from '../../analysis/types.ts'
import { MoveIcon } from '../../components/MoveIcon.tsx'
import { useT } from '../../i18n/index.tsx'

const TIERS: Quality[][] = [
  ['brilliant', 'great', 'tricky', 'book'],
  ['best', 'excellent', 'good'],
  ['inaccuracy', 'mistake', 'miss', 'blunder'],
]

export function QualityTiers() {
  const { t: T } = useT()
  const u = T.ui.home
  return (
    <div className="hm-grid">
      {TIERS.map((tier, i) => (
        <section key={i} className="card hm-tier">
          <h3>{u.qTiers[i]}</h3>
          <ul>
            {tier.map((q) => (
              <li key={q}>
                <MoveIcon q={q} size={30} />
                <div>
                  <h4>{T.review.qualities[q]}</h4>
                  <p>{T.home.legend[q]}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
