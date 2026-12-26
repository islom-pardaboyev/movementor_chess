import { useT } from '../../i18n/index.tsx'
import { EYE, KNIGHT } from './knight.ts'

export function AuthArt() {
  const { t: T } = useT()
  return (
    <div className="au-sky" aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="xMinYMid slice">
        <path className="au-knight" d={KNIGHT} />
        <path className="au-eye" d={EYE} />
      </svg>
      <p className="au-cap">{T.ui.auth.artText}</p>
    </div>
  )
}
