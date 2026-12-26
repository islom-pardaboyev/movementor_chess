import { useState, type CSSProperties } from 'react'
import { useT } from '../i18n/index.tsx'

const ORDER = [0, 5, 2, 3, null, 7, 6, 1, 4]
const LOOP_MS = 3400

export function KnightTour() {
  const [offset] = useState(() => `${Math.round(performance.now() % LOOP_MS)}ms`)
  return (
    <div className="tour" style={{ '--off': offset } as CSSProperties} aria-hidden="true">
      {ORDER.map((o, i) => (
        <i key={i} style={o === null ? undefined : ({ '--o': o } as CSSProperties)} />
      ))}
      <div className="kt">
        <svg viewBox="0 0 98 100">
          <path d="M94 100V52C91 27 78 16 64 14L54 2L52 17C45 20 40 26 37 33L12 58C9 61 9 65 11 68.5L14 74C16 77.5 20 78.5 23.5 77L33 72.5C41 74.5 50 72.5 58 66C60 76 53 82 46 87C40 91 37 95 36 100Z" />
        </svg>
      </div>
    </div>
  )
}

export function Loader() {
  const { t: T } = useT()
  return (
    <div className="ld" role="status">
      <div className="ldr">
        <KnightTour />
        <p>
          {T.loading.replace(/[.…]+$/, '')}
          <i aria-hidden="true">.</i>
          <i aria-hidden="true">.</i>
          <i aria-hidden="true">.</i>
        </p>
      </div>
    </div>
  )
}
