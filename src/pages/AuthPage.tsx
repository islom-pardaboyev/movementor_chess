import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { Logo } from '../components/Header.tsx'
import { GoogleIcon, Icon } from '../components/Icons.tsx'
import { LangSwitch } from '../components/LangSwitch.tsx'
import { ModeToggle } from '../features/appearance/ModeToggle.tsx'
import { AuthArt } from '../features/auth-form/AuthArt.tsx'
import { AuthNote } from '../features/auth-form/AuthNote.tsx'
import { FieldError } from '../features/auth-form/FieldError.tsx'
import { PasswordInput } from '../features/auth-form/PasswordInput.tsx'
import type { AuthNotice, FieldErrors } from '../features/auth-form/types.ts'
import { codeField, codeNotice, emailError, passwordError } from '../features/auth-form/validate.ts'
import { ResetFlow } from '../features/password-reset/ResetFlow.tsx'
import { ConsentCheckbox } from '../features/legal/ConsentCheckbox.tsx'
import { useSeo } from '../features/seo/useSeo.ts'
import { useT } from '../i18n/index.tsx'
import { useAuth } from '../lib/auth-context.tsx'
import { emailSignIn, emailSignUp, googleSignIn } from '../lib/firebase.ts'
import { safeNext } from '../lib/safe-next.ts'
import './AuthPage.css'

export function AuthPage() {
  const { t: T } = useT()
  useSeo('auth', { noindex: true })
  const t = T.auth
  const [params, setParams] = useSearchParams()
  const nav = useNavigate()
  const { user, loading } = useAuth()
  const next = safeNext(params.get('next'))
  const up = params.get('mode') === 'up'
  const needed = params.has('next')
  const resetting = params.get('mode') === 'reset'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [notice, setNotice] = useState<AuthNotice | null>(null)
  const [agreed, setAgreed] = useState(false)
  const consent = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!loading && user && !resetting) nav(next, { replace: true })
  }, [loading, user, resetting, next, nav])

  const setMode = (m: 'in' | 'up' | 'reset') => {
    const p = new URLSearchParams(params)
    if (m === 'in') p.delete('mode')
    else p.set('mode', m)
    setParams(p, { replace: true })
    setErrors({})
    setNotice(null)
  }

  async function run(fn: () => Promise<unknown>) {
    setBusy(true)
    setErrors({})
    setNotice(null)
    try {
      await fn()
    } catch (e) {
      const code = (e as { code?: string }).code ?? ''
      const key = code === 'auth/user-not-found' || code === 'auth/wrong-password' ? 'auth/invalid-credential' : code
      const note = codeNotice(code)
      setNotice(note)
      if (note !== 'google' && note !== 'locked') setErrors({ [codeField(code)]: t.errors[key] ?? t.errors.default! })
      else setErrors({ form: t.errors[key] ?? t.errors.default! })
    } finally {
      setBusy(false)
    }
  }
  const needAgree = () => {
    if (up && !agreed) {
      setErrors({ agree: t.agreeNeeded })
      consent.current?.focus()
      return true
    }
    return false
  }
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const found: FieldErrors = {
      email: emailError(email, T.ui.auth),
      password: passwordError(password, up, T.ui.auth),
      agree: up && !agreed ? t.agreeNeeded : undefined,
    }
    setErrors(found)
    const first = found.email ? 'em' : found.password ? 'pw' : null
    if (first) return void document.getElementById(first)?.focus()
    if (found.agree) return void consent.current?.focus()
    void run(() => (up ? emailSignUp(email.trim(), password) : emailSignIn(email.trim(), password)))
  }
  const clear = (field: keyof FieldErrors) => setErrors((v) => ({ ...v, [field]: undefined, form: undefined }))

  const u = T.ui.auth
  const strength = strengthOf(password)

  return (
    <div className="au">
      <main className="au-main">
        <div className="au-top">
          <Logo />
          <div className="au-tools">
            <LangSwitch />
            <ModeToggle className="icon-btn mode-btn" toLight={T.appearance.toLight} toDark={T.appearance.toDark} />
          </div>
        </div>
        <div className="au-center rise">
          <div className="au-box">
            {resetting ? (
              <ResetFlow
                initialEmail={email || user?.email || ''}
                onBack={() => setMode('in')}
                onDone={() => nav(next, { replace: true })}
              />
            ) : (
              <>
                <h1>{up ? t.welcomeUp : t.welcome}</h1>
                <p className="au-sub">{needed ? t.needLead : up ? u.leadUp : u.lead}</p>

                {notice ? (
                  <AuthNote
                    kind={notice}
                    detail={errors.form ?? ''}
                    onSignIn={() => setMode('in')}
                    onReset={() => setMode('reset')}
                  />
                ) : (
                  errors.form && (
                    <p className="notice error au-alert" role="alert">
                      {errors.form}
                    </p>
                  )
                )}

                <button
                  className="ed-btn ed-btn--secondary au-google"
                  type="button"
                  disabled={busy}
                  onClick={() => !needAgree() && void run(() => googleSignIn(up))}
                >
                  <GoogleIcon />
                  {t.google}
                </button>
                <div className="au-or">
                  <span />
                  {u.or}
                  <span />
                </div>

                <form className="au-form" onSubmit={submit} noValidate>
                  <div className="ed-field">
                    <label className="ed-field__label" htmlFor="em">
                      {t.email}
                    </label>
                    <input
                      id="em"
                      className="ed-input"
                      type="email"
                      autoComplete="email"
                      placeholder={t.emailPh}
                      required
                      aria-invalid={!!errors.email}
                      aria-describedby={errors.email && 'em-err'}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value)
                        setNotice(null)
                        clear('email')
                      }}
                    />
                    <FieldError id="em-err" text={errors.email} />
                  </div>
                  <div className="ed-field">
                    <div className="au-label-row">
                      <label className="ed-field__label" htmlFor="pw">
                        {t.password}
                      </label>
                      {!up && (
                        <button type="button" className="au-link" onClick={() => setMode('reset')}>
                          {T.reset.forgot}
                        </button>
                      )}
                    </div>
                    <PasswordInput
                      id="pw"
                      autoComplete={up ? 'new-password' : 'current-password'}
                      placeholder={up ? u.passwordPh : undefined}
                      required
                      aria-invalid={!!errors.password}
                      aria-describedby={errors.password && 'pw-err'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value)
                        clear('password')
                      }}
                    />
                    <FieldError id="pw-err" text={errors.password} />
                    {up && password && !errors.password && (
                      <>
                        <div className="au-meter" aria-hidden="true">
                          {[1, 2, 3, 4].map((i) => (
                            <span key={i} className={i <= strength ? 'on' : ''} />
                          ))}
                        </div>
                        <span className="ed-field__hint" aria-live="polite">
                          {u.strength[strength]}
                        </span>
                      </>
                    )}
                  </div>
                  {up && (
                    <div className="ed-field">
                      <ConsentCheckbox
                        ref={consent}
                        checked={agreed}
                        errorId={errors.agree && 'agree-err'}
                        onChange={(v) => {
                          setAgreed(v)
                          clear('agree')
                        }}
                      />
                      <FieldError id="agree-err" text={errors.agree} />
                    </div>
                  )}
                  <button
                    className="ed-btn ed-btn--primary ed-btn--lg au-submit"
                    type="submit"
                    disabled={busy}
                    aria-busy={busy}
                  >
                    {busy && <Icon name="spin" size={20} width={3} className="spinning" />}
                    {busy ? (up ? u.creating : u.signingIn) : up ? u.create : t.submitIn}
                  </button>
                </form>
                <p className="au-switch">
                  {up ? t.haveAccount : t.noAccount}{' '}
                  <button type="button" onClick={() => setMode(up ? 'in' : 'up')}>
                    {up ? t.goIn : t.goUp}
                  </button>
                </p>
              </>
            )}
          </div>
        </div>
      </main>

      <AuthArt />
    </div>
  )
}

function strengthOf(p: string): number {
  if (p.length < 8) return 0
  return 1 + [p.length >= 10, /\d/.test(p) && /\p{L}/u.test(p), /[^\p{L}\d]/u.test(p)].filter(Boolean).length
}
