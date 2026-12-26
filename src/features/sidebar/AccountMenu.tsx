import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { Icon } from '../../components/Icons.tsx'
import { UserAvatar } from '../../components/UserAvatar.tsx'
import { useT } from '../../i18n/index.tsx'
import { userLabel, type useAuth } from '../../lib/auth-context.tsx'
import { usePhone } from './usePhone.ts'

export function AccountMenu({ user }: { user: NonNullable<ReturnType<typeof useAuth>['user']> }) {
  const { t: T } = useT()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const small = usePhone()
  const [openAt, setOpenAt] = useState<string | null>(null)
  const open = openAt === pathname
  const box = useRef<HTMLDivElement>(null)
  const chip = useRef<HTMLButtonElement>(null)
  const name = userLabel(user)
  const here = pathname.startsWith('/account')
  const tone = `user-chip${here ? ' on' : ''}`

  useEffect(() => {
    if (!open) return
    const outside = (e: Event) => {
      if (!box.current?.contains(e.target as Node)) setOpenAt(null)
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpenAt(null)
      chip.current?.focus()
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  if (small)
    return (
      <Link to="/account" className={tone} aria-label={name} aria-current={here ? 'page' : undefined}>
        <UserAvatar user={user} className="user-av" />
      </Link>
    )

  const leave = async () => {
    setOpenAt(null)
    navigate('/')
    const { signOut } = await import('../../lib/firebase.ts')
    await signOut()
  }

  return (
    <div className="sb-who" ref={box}>
      {open && (
        <div className="sb-pop">
          <Link to="/account/profile" className="sb-opt" onClick={() => setOpenAt(null)}>
            <Icon name="user" size={17} width={2} />
            {T.nav.profile}
          </Link>
          <button type="button" className="sb-opt" onClick={() => void leave()}>
            <Icon name="logout" size={17} width={2} />
            {T.nav.signOut}
          </button>
        </div>
      )}
      <button
        ref={chip}
        type="button"
        className={tone}
        aria-expanded={open}
        aria-label={`${T.nav.account}, ${name}`}
        onClick={() => setOpenAt(open ? null : pathname)}
      >
        <UserAvatar user={user} className="user-av" />
        <span className="user-name sb-lb">{name}</span>
        <Icon name="updown" size={15} className="sb-updown" />
      </button>
    </div>
  )
}
