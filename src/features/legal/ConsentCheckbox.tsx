import type { Ref } from 'react'
import { Link } from 'react-router'
import { useT } from '../../i18n/index.tsx'
import './consent.css'

interface Props {
  checked: boolean
  onChange: (checked: boolean) => void
  ref?: Ref<HTMLInputElement>
  errorId?: string
}

export function ConsentCheckbox({ checked, onChange, ref, errorId }: Props) {
  const { t: T } = useT()
  const t = T.auth
  return (
    <label className="consent">
      <input
        ref={ref}
        type="checkbox"
        checked={checked}
        aria-invalid={!!errorId}
        aria-describedby={errorId}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span>
        {t.agreeLead}
        <Link to="/terms" target="_blank">
          {t.agreeTerms}
        </Link>
        {t.agreeAnd}
        <Link to="/privacy" target="_blank">
          {t.agreePrivacy}
        </Link>
        {t.agreeTail}
      </span>
    </label>
  )
}
