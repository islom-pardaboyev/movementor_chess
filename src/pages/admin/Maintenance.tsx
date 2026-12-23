import { useRef, useState, type FormEvent } from 'react'
import { MAX_MESSAGE } from '../../../shared/site/rules.ts'
import { BrandMark } from '../../components/BrandMark.tsx'
import { Initial, LineIcon } from '../../components/LineIcon.tsx'
import type { AdminAction, AdminData, AdminError, AdminState } from '../../features/admin/types.ts'
import { en } from '../../i18n/en.ts'
import { formatUntil } from './format.ts'
import './maintenance.css'

const ERRORS: Partial<Record<AdminError, string>> = {
  'bad-email': "That doesn't look like an email. Example: name@gmail.com",
  exists: 'This email is already on the list.',
  full: 'The list is full.',
}
const two = (n: number) => String(n).padStart(2, '0')

function split(ms: number | null) {
  if (ms === null) return { date: '', time: '' }
  const d = new Date(ms)
  return {
    date: `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`,
    time: `${two(d.getHours())}:${two(d.getMinutes())}`,
  }
}

interface Props {
  data: AdminData
  email: string
  act: AdminState['act']
}

export function Maintenance({ data, email, act }: Props) {
  const { on, until, message: saved } = data.site
  const [when, setWhen] = useState(() => split(until))
  const [message, setMessage] = useState(saved)
  const [typed, setTyped] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [now] = useState(() => Date.now())
  const dialog = useRef<HTMLDialogElement>(null)

  const chosen = when.date ? new Date(`${when.date}T${when.time || '00:00'}`).getTime() : null
  const text = message.trim()
  const registered = new Set(data.users.map((u) => u.email.toLowerCase()))
  const needle = typed.trim().toLowerCase()
  const suggestions = needle.length >= 2 ? [...registered].filter((e) => e.includes(needle)).slice(0, 5) : []
  const people = data.allowed.length + 1
  const left = chosen === null ? 0 : Math.max(0, Math.round((chosen - now) / 1000))

  async function run(action: AdminAction) {
    setBusy(true)
    const failed = await act(action)
    setBusy(false)
    setError(failed ? (ERRORS[failed] ?? "Couldn't save. Try again.") : '')
    return !failed
  }
  async function add(value: string) {
    if (await run({ action: 'allow', email: value })) setTyped('')
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    void add(typed)
  }
  const close = (open: boolean) => run({ action: 'maintenance', on: open, until: open ? chosen : null, message: text })
  const dirty = chosen !== until || text !== saved

  return (
    <>
      <div>
        <h1>Maintenance</h1>
        <p className="adm-muted">Close the site for everyone except the people you allow.</p>
      </div>
      <div className="adm-columns">
        <section className={`adm-card adm-state${on ? ' is-on' : ''}`}>
          <div className="adm-state-head">
            <span className="adm-state-icon">
              <LineIcon name={on ? 'lock' : 'check'} size={28} />
            </span>
            <div>
              <span className="adm-caps">Current state</span>
              <p className="adm-state-text" role="status">
                {on ? 'Maintenance is on' : 'The site is live'}
              </p>
              <span className="adm-muted adm-small">{on ? 'Open only to allowed people' : 'Open to everyone'}</span>
            </div>
          </div>
          <fieldset>
            <legend>
              Expected back <span className="adm-chip">optional</span>
            </legend>
            <div className="adm-pair">
              <input
                className="adm-input"
                type="date"
                aria-label="Date"
                value={when.date}
                onChange={(e) => setWhen((w) => ({ ...w, date: e.target.value }))}
              />
              <input
                className="adm-input"
                type="time"
                aria-label="Time"
                value={when.time}
                onChange={(e) => setWhen((w) => ({ ...w, time: e.target.value }))}
              />
            </div>
            <p className="adm-muted adm-small">Shows a countdown to visitors. The site won&apos;t reopen by itself.</p>
          </fieldset>
          <div className="adm-field">
            <label htmlFor="adm-msg">Message to visitors</label>
            <textarea
              id="adm-msg"
              className="adm-input"
              rows={3}
              maxLength={MAX_MESSAGE}
              value={message}
              placeholder={en.maintenance.text}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>
          {on ? (
            <>
              {dirty && (
                <button
                  type="button"
                  className="adm-btn adm-btn--quiet"
                  disabled={busy}
                  onClick={() => void close(true)}
                >
                  Save changes
                </button>
              )}
              <button type="button" className="adm-btn" disabled={busy} onClick={() => void close(false)}>
                Reopen the site
              </button>
            </>
          ) : (
            <button type="button" className="adm-btn adm-btn--warn" onClick={() => dialog.current?.showModal()}>
              Turn maintenance on…
            </button>
          )}
          {error && (
            <p className="adm-alert" role="alert">
              <LineIcon name="info" />
              {error}
            </p>
          )}
        </section>

        <div className="adm-stack">
          <section className="adm-card">
            <div className="adm-head">
              <h2>Allowed people</h2>
              <span className="adm-muted adm-small">
                {people} {people === 1 ? 'person' : 'people'} · you included
              </span>
            </div>
            <p className="adm-muted adm-small">
              They can keep using the site during maintenance. They sign in with Google.
            </p>
            <form className="adm-add" onSubmit={submit}>
              <input
                className="adm-input"
                aria-label="Email to allow, or search registered users"
                placeholder="Type an email or search users"
                autoComplete="off"
                value={typed}
                onChange={(e) => {
                  setTyped(e.target.value)
                  setError('')
                }}
              />
              <button
                type="submit"
                className="adm-btn adm-btn--quiet"
                disabled={busy || !/^\S+@\S+\.\S+$/.test(needle)}
              >
                Add
              </button>
            </form>
            {needle.length >= 2 && !error && (
              <ul className="adm-list adm-suggest">
                <li className="adm-suggest-title">Registered users</li>
                {suggestions.map((s) => (
                  <li key={s}>
                    <button type="button" disabled={data.allowed.includes(s)} onClick={() => void add(s)}>
                      <Initial email={s} />
                      <span>{s}</span>
                      <span>{data.allowed.includes(s) ? 'Added' : 'Add'}</span>
                    </button>
                  </li>
                ))}
                {!suggestions.length && (
                  <li className="adm-empty">No registered user found. Type the full email to add it.</li>
                )}
              </ul>
            )}
            <ul className="adm-list">
              <li className="adm-owner">
                <Initial email={email} />
                <div>
                  <b>{email}</b>
                  <span className="adm-muted adm-small">Admin · always allowed</span>
                </div>
                <span className="adm-locked" title="The admin can't be removed">
                  <LineIcon name="lock" size={16} />
                </span>
              </li>
              {data.allowed.map((a) => (
                <li key={a}>
                  <Initial email={a} />
                  <div>
                    <b>{a}</b>
                    <span className="adm-muted adm-small">{registered.has(a) ? 'Registered' : 'Added by email'}</span>
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove ${a}`}
                    disabled={busy}
                    onClick={() => void run({ action: 'disallow', email: a })}
                  >
                    <LineIcon name="close" />
                  </button>
                </li>
              ))}
              {!data.allowed.length && (
                <li className="adm-empty">Nobody else yet. Add testers who should keep access.</li>
              )}
            </ul>
          </section>

          <section className="adm-card">
            <h3 className="adm-caps">What visitors will see</h3>
            <div className="adm-preview">
              <BrandMark className="adm-preview-mark" />
              <b>{en.maintenance.title}</b>
              <p>{text || en.maintenance.text}</p>
              {chosen !== null && left > 0 ? (
                <div className="adm-count">
                  <span>{Math.floor(left / 3600)}h</span>
                  <span>{Math.floor((left % 3600) / 60)}m</span>
                  <span>until {formatUntil(chosen)}</span>
                </div>
              ) : (
                <span className="adm-count">
                  <span>{en.maintenance.soon}</span>
                </span>
              )}
            </div>
          </section>
        </div>
      </div>

      <dialog ref={dialog} className="adm-dialog" aria-labelledby="adm-confirm">
        <h2 id="adm-confirm">Close the site now?</h2>
        <ul>
          <li>
            {data.totals.visited.day} {data.totals.visited.day === 1 ? 'person is' : 'people are'} using it today.
            They&apos;ll see the maintenance page.
          </li>
          <li>
            {data.allowed.length
              ? `You and ${data.allowed.length} allowed ${data.allowed.length === 1 ? 'person' : 'people'} keep access.`
              : 'Only you keep access.'}
          </li>
          <li>{chosen ? `Countdown to ${formatUntil(chosen)}.` : 'No countdown: the end time isn’t set.'}</li>
        </ul>
        {error && (
          <p className="adm-alert" role="alert">
            {error}
          </p>
        )}
        <div className="adm-actions">
          <button type="button" className="adm-btn adm-btn--quiet" onClick={() => dialog.current?.close()}>
            Cancel
          </button>
          <button
            type="button"
            className="adm-btn adm-btn--warn"
            disabled={busy}
            onClick={() => void close(true).then((ok) => ok && dialog.current?.close())}
          >
            Close the site
          </button>
        </div>
      </dialog>
    </>
  )
}
