import { useState, type FormEvent } from 'react'
import { Icon } from '../../components/Icons.tsx'
import { useT } from '../../i18n/index.tsx'
import { useModal } from './useModal.ts'

const errorCode = (e: unknown) => (e as { code?: string }).code ?? ''

export function DeleteDialog({
  withPassword,
  onClose,
  onDelete,
}: {
  withPassword: boolean
  onClose: () => void
  onDelete: (password?: string) => Promise<void>
}) {
  const { t: T } = useT()
  const t = T.ui.account
  const [password, setPassword] = useState('')
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [left, setLeft] = useState(false)
  const ref = useModal()
  const word = typed.trim()
  const wrong = word !== '' && word !== t.deleteWord && (left || !t.deleteWord.startsWith(word))

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await onDelete(withPassword ? password : undefined)
    } catch (err) {
      const code = errorCode(err)
      setError((code !== 'default' && T.auth.errors[code]) || t.failed)
      setBusy(false)
    }
  }

  return (
    <dialog
      ref={ref}
      className="modal ac-modal"
      aria-labelledby="ac-confirm"
      onClose={() => {
        if (!ref.current?.open) onClose()
      }}
    >
      <form onSubmit={(e) => void submit(e)}>
        <h2 id="ac-confirm">{t.confirmTitle}</h2>
        <p className="muted">{t.confirmText}</p>
        {withPassword && (
          <div className="ed-field">
            <label className="ed-field__label" htmlFor="ac-pw">
              {T.auth.password}
            </label>
            <input
              id="ac-pw"
              className="ed-input"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        )}
        <div className="ed-field">
          <label className="ed-field__label" htmlFor="ac-type">
            {t.typeDelete(t.deleteWord)}
          </label>
          <input
            id="ac-type"
            className="ed-input"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            value={typed}
            aria-invalid={wrong || undefined}
            aria-describedby={wrong ? 'ac-type-error' : undefined}
            onChange={(e) => {
              setTyped(e.target.value)
              setLeft(false)
            }}
            onBlur={() => setLeft(true)}
          />
          {wrong && (
            <div id="ac-type-error" className="ac-hint bad" role="alert">
              <Icon name="warn" size={15} width={2.2} />
              {t.wordMismatch(t.deleteWord)}
            </div>
          )}
        </div>
        {error && (
          <p className="notice error" role="alert">
            {error}
          </p>
        )}
        <div className="ac-actions">
          <button type="button" className="ed-btn ed-btn--secondary" onClick={onClose} disabled={busy}>
            {t.cancel}
          </button>
          <button type="submit" className="ed-btn ac-delete" disabled={busy || typed.trim() !== t.deleteWord}>
            {busy && <Icon name="spin" size={18} width={3} className="spinning" />}
            <span>{withPassword ? t.confirm : t.confirmGoogle}</span>
          </button>
        </div>
      </form>
    </dialog>
  )
}
