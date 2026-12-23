import './Avatar.css'
import { useState } from 'react'
import type { User } from 'firebase/auth'
import { useAccountPrefs } from '../features/preferences/store.ts'
import { initials, userLabel } from '../lib/auth-context.tsx'

export function UserAvatar({ user, className }: { user: User; className: string }) {
  const [bad, setBad] = useState<string | null>(null)
  const { avatar } = useAccountPrefs()
  const src = user.photoURL ?? user.providerData.find((p) => p.photoURL)?.photoURL
  if (avatar) return <PieceAvatar avatar={avatar} className={className} />
  return (
    <span className={`${className} h`} aria-hidden="true">
      {src && bad !== src ? (
        <img src={src} alt="" referrerPolicy="no-referrer" onError={() => setBad(src)} />
      ) : (
        initials(userLabel(user))
      )}
    </span>
  )
}

export function PieceAvatar({ avatar, className = '' }: { avatar: string; className?: string }) {
  return (
    <span className={`ava ava-${avatar} ${className}`} aria-hidden="true">
      <span className={`pc pc-${avatar}`} />
    </span>
  )
}
