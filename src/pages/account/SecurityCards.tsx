import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import type { User } from 'firebase/auth'
import { Icon } from '../../components/Icons.tsx'
import { deleteFavorites } from '../../features/favorites/store.ts'
import { deleteStreak } from '../../features/streak/api.ts'
import { useT } from '../../i18n/index.tsx'
import { deleteAccount, signOut } from '../../lib/firebase.ts'
import { DeleteDialog } from './DeleteDialog.tsx'
import { SignOutDialog } from './SignOutDialog.tsx'
import type { Leaving } from './types.ts'

const providers = (user: User) => ({
  google: user.providerData.some((p) => p.providerId === 'google.com'),
  password: user.providerData.some((p) => p.providerId === 'password'),
})

export function SecurityCard({ user, onLeave }: { user: User; onLeave: (leaving: Leaving) => void }) {
  const { t: T } = useT()
  const t = T.ui.account
  const [asking, setAsking] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const { google, password } = providers(user)

  return (
    <section id="ac-security" tabIndex={-1} className="card ac-card" aria-labelledby="ac-security-title">
      <h2 id="ac-security-title" className="ac-gap">
        {t.security}
      </h2>
      {password && (
        <div className="ac-row nowrap">
          <div className="ac-row-t">
            <b>{t.password}</b>
            <span>{t.passwordAbout}</span>
          </div>
          <Link to="/auth?mode=reset&next=/account/security" className="ed-btn ed-btn--secondary">
            {t.change}
          </Link>
        </div>
      )}
      <div className="ac-row nowrap">
        <div className="ac-row-t">
          <b>{t.signOutTitle}</b>
          <span>{t.signOutAbout}</span>
        </div>
        <button type="button" className="ed-btn ed-btn--secondary" onClick={() => setAsking(true)}>
          <Icon name="logout" size={17} width={2.2} />
          {t.signOut}
        </button>
      </div>
      <div className="ac-row nowrap">
        <div className="ac-row-t">
          <b>{t.deleteTitle}</b>
          <span>{t.deleteText}</span>
        </div>
        <button
          type="button"
          className="ed-btn ed-btn--secondary ac-delete-open"
          aria-label={t.deleteTitle}
          onClick={() => setConfirm(true)}
        >
          <Icon name="trash" size={17} width={2.2} />
          {t.remove}
        </button>
      </div>

      {asking && (
        <SignOutDialog
          onClose={() => setAsking(false)}
          onConfirm={() => {
            onLeave('out')
            void signOut()
          }}
        />
      )}
      {confirm && (
        <DeleteDialog
          withPassword={password && !google}
          onClose={() => setConfirm(false)}
          onDelete={async (pw) => {
            onLeave('deleted')
            try {
              await deleteAccount(user, pw, async () => {
                await deleteFavorites(user)
                await deleteStreak(user)
              })
            } catch (e) {
              onLeave(null)
              throw e
            }
          }}
        />
      )}
    </section>
  )
}

export function SignInCard({ user }: { user: User }) {
  const { t: T } = useT()
  const t = T.ui.account
  const nav = useNavigate()
  const { google, password } = providers(user)
  const date = (v: string | undefined) => {
    if (!v) return '—'
    const d = new Date(v)
    return T.games.dateY(d.getDate(), d.getMonth(), d.getFullYear())
  }

  return (
    <section className="card ac-card" aria-labelledby="ac-signin">
      <h2 id="ac-signin" className="ac-gap">
        {t.signin}
      </h2>
      {[google && 'Google', password && t.emailMethod].filter(Boolean).map((method) => (
        <div key={String(method)} className="ac-row">
          <div className="ac-row-t">
            <b>{method}</b>
            <span>{user.email}</span>
          </div>
          <span className="ac-tag">{t.active}</span>
        </div>
      ))}
      <div className="ac-row nowrap">
        <b>{t.created}</b>
        <span className="ac-date num">{date(user.metadata.creationTime)}</span>
      </div>
      <div className="ac-row nowrap">
        <b>{t.lastSignIn}</b>
        <span className="ac-date num">{date(user.metadata.lastSignInTime)}</span>
      </div>
      <div className="ac-row">
        <div className="ac-row-t">
          <b>{t.prefTour}</b>
          <span>{t.prefTourAbout}</span>
        </div>
        <button
          type="button"
          className="ed-btn ed-btn--secondary"
          onClick={() => void nav('/games', { state: { intro: true } })}
        >
          {T.ui.intro.replay}
        </button>
      </div>
    </section>
  )
}
