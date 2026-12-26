import { useState, type FormEvent } from 'react'
import type { User } from 'firebase/auth'
import { Icon } from '../../components/Icons.tsx'
import { PieceAvatar } from '../../components/UserAvatar.tsx'
import { AVATARS } from '../../features/preferences/rules.ts'
import { setAccountPrefs, useAccountPrefs } from '../../features/preferences/store.ts'
import { useT } from '../../i18n/index.tsx'
import { initials, useAuth, userLabel } from '../../lib/auth-context.tsx'
import { renameUser } from '../../lib/firebase.ts'

export function ProfileCard({ user, onSaved }: { user: User; onSaved: () => void }) {
  const { t: T } = useT()
  const t = T.ui.account
  const { refresh } = useAuth()
  const { avatar } = useAccountPrefs()
  const [name, setName] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<'saved' | 'failed' | null>(null)
  const value = name ?? user.displayName ?? ''
  const changed = value.trim() !== '' && value.trim() !== (user.displayName ?? '')
  const photo = user.photoURL ?? user.providerData.find((p) => p.photoURL)?.photoURL

  async function save(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setNote(null)
    try {
      await renameUser(user, value.trim())
      setName(null)
      refresh()
      setNote('saved')
    } catch {
      setNote('failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section id="ac-profile-card" tabIndex={-1} className="card ac-card" aria-labelledby="ac-profile">
      <h2 id="ac-profile">{t.profile}</h2>
      <p className="ac-sub">{t.profileSub}</p>
      <div className="ac-block">
        <div className="ac-label" id="ac-avatar">
          {t.avatar}
        </div>
        <div className="ac-avatars" role="group" aria-labelledby="ac-avatar">
          <button
            type="button"
            className="ac-pick"
            aria-label={t.avatarOwn}
            title={t.avatarOwn}
            aria-pressed={avatar === ''}
            onClick={() => {
              setAccountPrefs({ avatar: '' })
              onSaved()
            }}
          >
            <span className="ac-own h">
              {photo ? <img src={photo} alt="" referrerPolicy="no-referrer" /> : initials(userLabel(user))}
            </span>
          </button>
          {AVATARS.map((a) => (
            <button
              key={a}
              type="button"
              className="ac-pick"
              aria-label={t.avatars[a]}
              title={t.avatars[a]}
              aria-pressed={avatar === a}
              onClick={() => {
                setAccountPrefs({ avatar: a })
                onSaved()
              }}
            >
              <PieceAvatar avatar={a} />
            </button>
          ))}
        </div>
      </div>
      <form className="ac-block" onSubmit={(e) => void save(e)}>
        <label className="ac-label" htmlFor="ac-name">
          {t.name}
        </label>
        <div className="ac-field">
          <input
            id="ac-name"
            className="ed-input"
            value={value}
            maxLength={30}
            autoComplete="nickname"
            aria-describedby="ac-name-hint"
            onChange={(e) => {
              setName(e.target.value)
              setNote(null)
            }}
          />
          <button type="submit" className="ed-btn ed-btn--secondary" disabled={busy || !changed}>
            {busy && <Icon name="spin" size={18} width={3} className="spinning" />}
            <span>{note === 'saved' ? t.saved : t.save}</span>
          </button>
        </div>
        <div
          id="ac-name-hint"
          className={`ac-hint${note === 'failed' ? ' bad' : ''}`}
          role={note === 'failed' ? 'alert' : 'status'}
        >
          {note === 'failed' && <Icon name="warn" size={15} width={2.4} />}
          {note === 'failed' ? t.failed : t.nameHint}
        </div>
      </form>
    </section>
  )
}
