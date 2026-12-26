import { useState } from 'react'
import type { Quality } from '../../analysis/types.ts'
import { MoveIcon } from '../../components/MoveIcon.tsx'
import { useT } from '../../i18n/index.tsx'

const ALL: Quality[] = [
  'brilliant',
  'great',
  'tricky',
  'book',
  'best',
  'excellent',
  'good',
  'inaccuracy',
  'mistake',
  'miss',
  'blunder',
]

export function Marks() {
  const { t: T } = useT()
  const [picked, setPicked] = useState<Quality>('blunder')
  return (
    <section className="hu-marks rise d4" aria-labelledby="hu-q">
      <div>
        <h2 id="hu-q" className="h">
          {T.ui.home.qTitle}
        </h2>
        <p className="muted" aria-live="polite">
          <b className="h">{T.review.qualities[picked]}.</b> {T.home.legend[picked]}
        </p>
      </div>
      <ul>
        {ALL.map((q) => (
          <li key={q}>
            <button
              type="button"
              aria-pressed={q === picked}
              aria-label={T.review.qualities[q]}
              onClick={() => setPicked(q)}
              onMouseEnter={() => setPicked(q)}
              onFocus={() => setPicked(q)}
            >
              <MoveIcon q={q} size={34} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
