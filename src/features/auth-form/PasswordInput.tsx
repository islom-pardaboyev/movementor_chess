import { useState, type InputHTMLAttributes } from 'react'
import { useT } from '../../i18n/index.tsx'
import { IconSwap } from '../../motion/IconSwap.tsx'
import './auth-form.css'

export function PasswordInput(props: Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'className'>) {
  const { t: T } = useT()
  const u = T.ui.auth
  const [show, setShow] = useState(false)
  return (
    <div className="af-pw">
      <input {...props} className="ed-input" type={show ? 'text' : 'password'} />
      <button type="button" aria-label={show ? u.hide : u.show} aria-pressed={show} onClick={() => setShow(!show)}>
        <IconSwap a="eye" b="eyeOff" on={show} />
      </button>
    </div>
  )
}
