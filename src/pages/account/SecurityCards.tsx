import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import type { User } from 'firebase/auth'
import { Icon } from '../../components/Icons.tsx'
import { deleteFavorites } from '../../features/favorites/store.ts'
import { deleteStreak } from '../../features/streak/api.ts'
import { useT } from '../../i18n/index.tsx'
import { deleteAccount, signOut } from '../../lib/firebase.ts'
import { DeleteDialog } from './DeleteDialog.tsx'
import { Section } from './Section.tsx'
import { SignOutDialog } from './SignOutDialog.tsx'
import type { Leaving } from './types.ts'

const providers = (user: User) => ({
  google: user.providerData.some((p) => p.providerId === 'google.com'),
  password: user.providerData.some((p) => p.providerId === 'password'),
})

export function SecurityCards({ user, onLeave }: { user: User; onLeave: (leaving: Leaving) => void }) {
  const { t: T } = useT()
  const t = T.ui.account
  const nav = useNavigate()
  const [asking, setAsking] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const { google, password } = providers(user)
  const date = (v: string | undefined) => {
    if (!v) return '—'
    const d = new Date(v)
    return T.games.dateY(d.getDate(), d.getMonth(), d.getFullYear())
  }
  const methods = [google && ['G', 'Google'], password && ['@', t.emailMethod]].filter(Boolean) as [string, string][]

  return (
    <>
      <Section id="ac-signin" cardId="ac-security" title={t.signin} about={t.signinAbout}>
        {methods.map(([mark, method]) => (
          <div key={method} className="ac-method">
            <span className="ac-method-mark h" aria-hidden="true">
              {mark}
            </span>
            <div className="ac-row-t">
              <b>{method}</b>
              <span>{user.email}</span>
            </div>
            <span className="ac-tag">
              <Icon name="check" size={14} width={3} />
              {t.active}
            </span>
          </div>
        ))}
        <dl className="ac-facts num">
          <div>
            <dt>{t.created}</dt>
            <dd className="h">{date(user.metadata.creationTime)}</dd>
          </div>
          <div>
            <dt>{t.lastSignIn}</dt>
            <dd className="h">{date(user.metadata.lastSignInTime)}</dd>
          </div>
        </dl>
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
      </Section>

      <Section id="ac-device" title={t.device} about={t.deviceAbout}>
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
            <Icon name="refresh" size={17} width={2.2} />
            {T.ui.intro.replay}
          </button>
        </div>
      </Section>

      <Section id="ac-danger" title={t.deleteTitle} about={t.deleteAbout}>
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
      </Section>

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
    </>
  )
}
