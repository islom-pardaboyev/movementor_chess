import { CheckDraw } from '../../motion/CheckDraw.tsx'
import { useEffect, useState, type FormEvent } from 'react'
import { Icon } from '../../components/Icons.tsx'
import { FieldError } from '../auth-form/FieldError.tsx'
import { PasswordInput } from '../auth-form/PasswordInput.tsx'
import type { FieldErrors } from '../auth-form/types.ts'
import { emailError, passwordError } from '../auth-form/validate.ts'
import { useT } from '../../i18n/index.tsx'
import { resetRequest } from './api.ts'
import type { ResetFlowProps, ResetStep } from './types.ts'
import './reset.css'

const RESEND_S = 60

export function ResetFlow({ initialEmail, onBack, onDone }: ResetFlowProps) {
  const { t: T, lang } = useT()
  const t = T.reset
  const [step, setStep] = useState<ResetStep>('email')
  const [email, setEmail] = useState(initialEmail)
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [wait, setWait] = useState(0)
  const [google, setGoogle] = useState(false)

  useEffect(() => {
    if (wait <= 0) return
    const id = setTimeout(() => setWait(wait - 1), 1000)
    return () => clearTimeout(id)
  }, [wait])

  async function run(fn: () => Promise<void>) {
    setBusy(true)
    setErrors({})
    try {
      await fn()
    } catch (e) {
      const key = (e as Error).message
      const field = key === 'bad-code' ? 'code' : key === 'weak-password' ? 'password' : 'form'
      setErrors({ [field]: t.errors[key] ?? t.errors.default! })
    } finally {
      setBusy(false)
    }
  }

  const sendCode = () =>
    run(async () => {
      await resetRequest({ action: 'code', email: email.trim(), lang })
      setStep('code')
      setCode('')
      setWait(RESEND_S)
    })

  const save = () =>
    run(async () => {
      await resetRequest({ action: 'reset', email: email.trim(), code, password })
      try {
        const { emailSignIn } = await import('../../lib/firebase.ts')
        const { user } = await emailSignIn(email.trim(), password)
        setGoogle(user.providerData.some((p) => p.providerId === 'google.com'))
      } catch (e) {
        console.warn('sign in after reset', e)
      }
      setStep('done')
    })

  const submit = (fn: () => Promise<void>, check: () => FieldErrors) => (e: FormEvent) => {
    e.preventDefault()
    const found = check()
    setErrors(found)
    const first = found.email ? 'pr-em' : found.code ? 'pr-code' : found.password ? 'pr-pw' : null
    if (first) return void document.getElementById(first)?.focus()
    void fn()
  }
  const checkEmail = () => ({ email: emailError(email, T.ui.auth) })
  const checkCode = () => ({
    code: code.length === 6 ? undefined : t.errCode,
    password: passwordError(password, true, T.ui.auth),
  })

  const alert = errors.form && (
    <p className="notice error" role="alert">
      {errors.form}
    </p>
  )
  const spin = busy && <Icon name="spin" size={20} width={3} className="spinning" />
  const primary = 'ed-btn ed-btn--primary ed-btn--lg au-submit'

  if (step === 'done')
    return (
      <div className="pr-done">
        <span className="pr-ok" aria-hidden="true">
          <CheckDraw size={44} />
        </span>
        <h1>{t.doneTitle}</h1>
        <p className="au-sub">{google ? t.doneGoogle : t.doneText}</p>
        <button type="button" className={primary} onClick={onDone}>
          {t.go}
        </button>
      </div>
    )

  return (
    <>
      {step === 'code' && (
        <span className="pr-mail" aria-hidden="true">
          <Icon name="mail" size={28} width={2} />
        </span>
      )}
      <h1>{step === 'email' ? t.title : t.codeTitle}</h1>
      <p className="au-sub">{step === 'email' ? t.lead : t.sent(email.trim())}</p>

      {step === 'email' ? (
        <form className="au-form pr-form" onSubmit={submit(sendCode, checkEmail)} noValidate>
          <div className="ed-field">
            <label className="ed-field__label" htmlFor="pr-em">
              {T.auth.email}
            </label>
            <input
              id="pr-em"
              className="ed-input"
              type="email"
              autoComplete="email"
              placeholder={T.auth.emailPh}
              required
              autoFocus
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? 'pr-em-err' : 'pr-em-hint'}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setErrors({})
              }}
            />
            <FieldError id="pr-em-err" text={errors.email} />
            <span className="ed-field__hint" id="pr-em-hint">
              {t.hint}
            </span>
          </div>
          {alert}
          <button type="submit" className={primary} disabled={busy} aria-busy={busy}>
            {spin}
            {busy ? t.sending : t.send}
          </button>
        </form>
      ) : (
        <form className="au-form pr-form" onSubmit={submit(save, checkCode)} noValidate>
          <input type="email" autoComplete="username" value={email.trim()} readOnly hidden />
          <div className="ed-field">
            <div className="pr-code">
              <input
                id="pr-code"
                aria-label={t.code}
                aria-invalid={!!errors.code}
                aria-describedby={errors.code && 'pr-code-err'}
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                autoFocus
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                  setErrors((v) => ({ ...v, code: undefined }))
                }}
              />
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <span key={i} aria-hidden="true" className={i === code.length ? 'at' : ''}>
                  {code[i]}
                </span>
              ))}
            </div>
            <FieldError id="pr-code-err" text={errors.code} />
          </div>
          <button
            type="button"
            className="au-link pr-resend"
            disabled={busy || wait > 0}
            onClick={() => void sendCode()}
          >
            {wait > 0 ? t.resendIn(wait) : t.resend}
          </button>
          <div className="ed-field">
            <label className="ed-field__label" htmlFor="pr-pw">
              {t.password}
            </label>
            <PasswordInput
              id="pr-pw"
              autoComplete="new-password"
              placeholder={T.ui.auth.passwordPh}
              required
              aria-invalid={!!errors.password}
              aria-describedby={errors.password && 'pr-pw-err'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                setErrors((v) => ({ ...v, password: undefined }))
              }}
            />
            <FieldError id="pr-pw-err" text={errors.password} />
          </div>
          {alert}
          <button type="submit" className={primary} disabled={busy} aria-busy={busy}>
            {spin}
            {busy ? t.saving : t.save}
          </button>
        </form>
      )}

      <button type="button" className="au-link pr-back" onClick={step === 'email' ? onBack : () => setStep('email')}>
        <Icon name="back" size={18} />
        {step === 'email' ? t.back : t.changeEmail}
      </button>
    </>
  )
}
