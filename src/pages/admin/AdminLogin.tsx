import { useState, type FormEvent } from 'react'
import { LineIcon } from '../../components/LineIcon.tsx'
import { ModeToggle } from '../../features/appearance/ModeToggle.tsx'
import { useAppearance } from '../../features/appearance/store.ts'
import { EYE, KNIGHT } from '../../features/auth-form/knight.ts'
import type { AdminState, LoginError } from '../../features/admin/types.ts'
import { Brand } from './Brand.tsx'
import './login.css'

const ERRORS: Record<LoginError, string> = {
  credentials: 'Wrong login or password. Sign-in is blocked for a while after several failed tries.',
  locked: 'Too many failed tries. Wait 15 minutes and try again.',
  'not-configured': 'Admin login is not set up on the server.',
  server: "Couldn't reach the server. Try again.",
}

export function AdminLogin({ logIn }: { logIn: AdminState['logIn'] }) {
  const theme = useAppearance()
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<LoginError | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    setError(await logIn(login, password))
    setBusy(false)
  }

  return (
    <div className="adm adm-loginpage" data-theme={theme === 'dark' ? 'light' : 'dark'}>
      <div className="adm-sky" aria-hidden="true">
        <svg viewBox="0 0 100 100" preserveAspectRatio="xMinYMid slice">
          <path className="adm-knight" d={KNIGHT} />
          <path className="adm-eye" d={EYE} />
        </svg>
        <p>The other side of the board</p>
      </div>
      <header>
        <Brand />
        <ModeToggle className="adm-icon mode-btn" toLight="Light theme" toDark="Dark theme" />
      </header>
      <main>
        <form onSubmit={(e) => void submit(e)}>
          <h1>Admin panel sign in</h1>
          <p className="adm-muted">This page is only for the site owner. It contains users&apos; emails.</p>
          {error && (
            <p className="adm-alert" role="alert">
              <LineIcon name="warning" />
              {ERRORS[error]}
            </p>
          )}
          <label>
            Login
            <input
              className="adm-input"
              autoComplete="username"
              placeholder="Your login"
              required
              value={login}
              onChange={(e) => setLogin(e.target.value)}
            />
          </label>
          <label>
            Password
            <span className="adm-password">
              <input
                className="adm-input"
                type={show ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Your password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShow(!show)}
                aria-label={show ? 'Hide password' : 'Show password'}
              >
                <LineIcon name={show ? 'eyeOff' : 'eye'} size={20} />
              </button>
            </span>
          </label>
          <button type="submit" className="adm-btn" disabled={busy}>
            {busy && <LineIcon name="spinner" size={20} />}
            {busy ? 'Checking…' : 'Sign in'}
          </button>
          <p className="adm-foot">
            <LineIcon name="lock" size={16} />
            Access is checked on the server
          </p>
        </form>
      </main>
    </div>
  )
}
