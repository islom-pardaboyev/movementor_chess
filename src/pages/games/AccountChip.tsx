import { useEffect, useRef, type FormEvent } from 'react'
import { Icon } from '../../components/Icons.tsx'
import { NameInput } from '../../features/name-search/NameInput.tsx'
import { useT } from '../../i18n/index.tsx'

interface Props {
  name: string
  me: string
  loading: boolean
  updated: string
  editing: boolean
  onName: (v: string) => void
  onEdit: (open: boolean) => void
  onLoad: (name: string) => void
}

export function AccountChip({ name, me, loading, updated, editing, onName, onEdit, onLoad }: Props) {
  const { t: T } = useT()
  const t = T.games
  const u = T.ui.games
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (editing) input.current?.focus()
  }, [editing])
  const shown = me || name
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    onEdit(false)
    onLoad(name)
  }
  if (editing) {
    return (
      <form className="gm-chip editing" onSubmit={submit}>
        <label className="sr-only" htmlFor="gm-user">
          {t.userLabel}
        </label>
        <NameInput
          id="gm-user"
          ref={input}
          value={name}
          placeholder={t.userPlaceholder}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          onValue={onName}
          onKeyDown={(e) => {
            if (e.key !== 'Escape') return
            onName(me)
            onEdit(false)
          }}
        />
        <button type="submit" className="ed-btn ed-btn--secondary ed-btn--sm" disabled={loading || !name.trim()}>
          {u.load}
        </button>
      </form>
    )
  }
  return (
    <>
      <div className="gm-chip">
        <Icon name="check" size={16} className="gm-ok" />
        <button
          type="button"
          className="gm-chip-name"
          title={u.changeUser}
          aria-label={`${u.changeUser}: ${shown}`}
          onClick={() => onEdit(true)}
        >
          {shown}
        </button>
        <span className="muted num" role="status">
          {loading ? u.updating : updated || u.connected}
        </span>
      </div>
      <button
        type="button"
        className="ed-btn ed-btn--secondary gm-refresh"
        aria-label={u.refresh}
        title={updated ? u.updated(updated) : u.refreshGames}
        aria-busy={loading}
        disabled={loading || !shown.trim()}
        onClick={() => onLoad(shown)}
      >
        <Icon name="refresh" size={18} className={loading ? 'gm-spin' : undefined} />
      </button>
    </>
  )
}
