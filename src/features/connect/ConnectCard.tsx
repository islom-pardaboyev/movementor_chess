import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { Icon } from '../../components/Icons.tsx'
import { useT } from '../../i18n/index.tsx'
import { MAIN_THEME } from '../../pieces/catalog.ts'
import { Piece } from '../../pieces/Piece.tsx'
import { FieldError } from '../auth-form/FieldError.tsx'
import { CHESS_NAME } from '../landing/pending.ts'
import { NameInput } from '../name-search/NameInput.tsx'
import type { ConnectCardProps } from './types.ts'
import './connect.css'

export function ConnectCard({ name, status, onName, onSubmit, onPgn }: ConnectCardProps) {
  const { t: T } = useT()
  const t = T.ui.connect
  const [local, setLocal] = useState('')
  const [edited, setEdited] = useState(false)
  const loading = status === 'loading'
  const error = local || (status === 'notFound' && !edited ? t.notFound : '')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const value = name.trim()
    if (!value) return setLocal(t.errEmpty)
    if (!CHESS_NAME.test(value)) return setLocal(t.errBad)
    setLocal('')
    setEdited(false)
    onSubmit(value)
  }

  const pgn = (
    <button type="button" className="ed-btn ed-btn--secondary cn-wide" onClick={onPgn}>
      <Icon name="upload" size={18} />
      {T.games.uploadPgn}
    </button>
  )

  return (
    <div className="cn">
      <form className="card cn-card" onSubmit={submit} noValidate>
        <div className="ed-field">
          <label className="ed-field__label" htmlFor="cn-name">
            {t.label}
          </label>
          <NameInput
            id="cn-name"
            className="ed-input"
            value={name}
            placeholder={t.placeholder}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-invalid={!!error}
            aria-describedby={error ? 'cn-err' : 'cn-hint'}
            onValue={(v) => {
              onName(v)
              setLocal('')
              setEdited(true)
            }}
          />
          <FieldError id="cn-err" text={error} />
          {!error && (
            <span className="ed-field__hint" id="cn-hint" role="status">
              {loading ? t.waiting : t.hint}
            </span>
          )}
        </div>
        {status === 'ok' && !edited && (
          <div className="cn-note warn" role="status">
            <Icon name="warn" size={20} width={2} />
            <div>
              <p className="cn-note-title">{t.emptyTitle}</p>
              <p>{t.emptyText}</p>
            </div>
          </div>
        )}
        {status === 'network' && (
          <div className="cn-note bad" role="alert">
            <Icon name="warn" size={20} width={2} />
            <div>
              <p className="cn-note-title">{t.networkTitle}</p>
              <p>{t.networkText}</p>
            </div>
          </div>
        )}
        <button
          type="submit"
          className="ed-btn ed-btn--primary ed-btn--lg cn-wide"
          disabled={loading}
          aria-busy={loading}
        >
          {loading && <Icon name="spin" size={20} width={3} className="spinning" />}
          <span>{loading ? t.opening : status === 'network' ? T.ui.state.retry : t.submit}</span>
        </button>
        <div className="cn-or">
          <span />
          {t.or}
          <span />
        </div>
        {pgn}
        <Link to="/review/sample" className="cn-sample">
          {t.sample}
        </Link>
      </form>
      <section className="card cn-help">
        <h2>{t.helpTitle}</h2>
        <ol>
          {t.helpSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <div className="cn-example" aria-hidden="true">
          <span className="cn-ava">
            <Piece type="n" color="b" set={MAIN_THEME.set} finish={MAIN_THEME.finish} />
          </span>
          <div>
            <b>your_name_1</b>
            <small>{t.helpMark}</small>
          </div>
        </div>
      </section>
    </div>
  )
}
