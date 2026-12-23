import { useState } from 'react'
import type { Profile } from '../lib/profile.ts'
import './Avatar.css'

export function Avatar({ p, size = 30 }: { p?: Profile; size?: number }) {
  const [bad, setBad] = useState<string | null>(null)
  const st = { width: size, height: size }
  if (p?.avatar && bad !== p.avatar) {
    return (
      <img
        className="av"
        style={st}
        src={p.avatar}
        alt=""
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setBad(p.avatar ?? null)}
      />
    )
  }
  return (
    <span className="av av-def" style={st} aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path d="M12 3.5a3.2 3.2 0 0 0-1.9 5.8c-1.3.5-2.2 1.7-2.2 3.2 0 .9.3 1.6.8 2.2H7.2v2h9.6v-2h-1.5c.5-.6.8-1.3.8-2.2 0-1.5-.9-2.7-2.2-3.2A3.2 3.2 0 0 0 12 3.5ZM6 18h12v2.5H6z" />
      </svg>
    </span>
  )
}
