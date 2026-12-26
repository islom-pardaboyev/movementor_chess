import { useState, type FormEvent } from 'react'
import { Icon } from '../../components/Icons.tsx'
import { SegSelect } from '../../components/SegSelect.tsx'
import { Switch } from '../../components/Switch.tsx'
import { FIRST_FILTERS } from '../../features/preferences/rules.ts'
import { setAccountPrefs, useAccountPrefs } from '../../features/preferences/store.ts'
import { useT } from '../../i18n/index.tsx'
import { ChessComError, fetchArchives } from '../../lib/chesscom.ts'
import { setChesscomUser } from '../../lib/sync.ts'
import type { ChessNote } from './types.ts'

const USER_KEY = 'etyud:chesscom-user'
const VALID = /^[A-Za-z0-9_-]{3,25}$/

export function ChessCard({ onNote }: { onNote: (note: ChessNote | null) => void }) {
  const { t: T } = useT()
  const t = T.ui.account
  const [user, setUser] = useState(() => localStorage.getItem(USER_KEY) ?? '')
  const [draft, setDraft] = useState<string | null>(null)
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState('')
  const [found, setFound] = useState(false)
  const value = draft ?? user
  const changed = value.trim() !== '' && value.trim() !== user

  const fail = (field: string, note = field) => {
    setError(field)
    onNote({ kind: 'failed', text: note })
  }
  const fix = (field: string) => fail(field, user ? `${t.fixName} ${t.oldName}` : t.fixName)

  async function save(e: FormEvent) {
    e.preventDefault()
    const name = value.trim()
    onNote(null)
    setFound(false)
    if (!VALID.test(name)) return fix(t.badName)
    setChecking(true)
    setError('')
    try {
      await fetchArchives(name)
      await setChesscomUser(name)
      setUser(name)
      setDraft(null)
      setFound(true)
      onNote({ kind: 'saved', name })
    } catch (err) {
      if (err instanceof ChessComError && err.kind === 'notFound') fix(t.noPlayer)
      else fail(t.failed)
    } finally {
      setChecking(false)
    }
  }

  return (
    <section id="ac-chess" tabIndex={-1} className="card ac-card" aria-labelledby="ac-chess-title">
      <h2 id="ac-chess-title">{t.chessTitle}</h2>
      <form className="ac-block" onSubmit={(e) => void save(e)} noValidate>
        <label className="ac-label" htmlFor="ac-user">
          {t.chessName}
        </label>
        <input
          id="ac-user"
          className="ed-input"
          value={value}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-describedby="ac-user-hint"
          aria-invalid={!!error}
          onChange={(e) => {
            setDraft(e.target.value)
            setError('')
            setFound(false)
          }}
        />
        <div id="ac-user-hint" className={`ac-hint${error ? ' bad' : found ? ' ok' : ''}`}>
          {(error || found) && <Icon name={error ? 'warn' : 'check'} size={15} width={2.4} />}
          {error || (found ? t.found : t.chessSub)}
        </div>
        {user && changed && <div className="ac-hint">{t.switchWarn}</div>}
        <button type="submit" className="ed-btn ed-btn--primary ac-save" disabled={checking || !changed}>
          {checking && <Icon name="spin" size={18} width={3} className="spinning" />}
          <span>{checking ? t.checking : t.save}</span>
        </button>
      </form>
    </section>
  )
}

export function LoadingCard({ onSaved }: { onSaved: () => void }) {
  const { t: T } = useT()
  const t = T.ui.account
  const prefs = useAccountPrefs()
  return (
    <section className="card ac-card" aria-labelledby="ac-loading">
      <h2 id="ac-loading" className="ac-gap">
        {t.loading}
      </h2>
      <div className="ac-row nowrap">
        <div className="ac-row-t">
          <b>{t.autoGames}</b>
          <span>{t.autoGamesAbout}</span>
        </div>
        <Switch
          on={prefs.auto}
          label={t.autoGames}
          onChange={(auto) => {
            setAccountPrefs({ auto })
            onSaved()
          }}
        />
      </div>
      <div className="ac-row">
        <div className="ac-row-t">
          <b>{t.showFirst}</b>
          <span>{t.showFirstAbout}</span>
        </div>
        <SegSelect
          label={t.showFirst}
          value={prefs.first}
          options={FIRST_FILTERS.map((f) => [f, f === 'all' ? t.all : f[0]!.toUpperCase() + f.slice(1)] as const)}
          onChange={(first) => {
            setAccountPrefs({ first })
            onSaved()
          }}
        />
      </div>
    </section>
  )
}
