import type { Profile } from './types.ts'

export type { Profile }
const TTL = 7 * 24 * 3600 * 1000
const key = (u: string) => `etyud:profile:${u.toLowerCase()}`

export async function fetchProfile(username: string): Promise<Profile> {
  try {
    const raw = localStorage.getItem(key(username))
    if (raw) {
      const c = JSON.parse(raw) as { t: number; p: Profile }
      if (Date.now() - c.t < TTL) return c.p
    }
  } catch {}
  try {
    const res = await fetch(`https://api.chess.com/pub/player/${encodeURIComponent(username.toLowerCase())}`)
    if (!res.ok) return {}
    const j = (await res.json()) as { avatar?: string; country?: string }
    const cc = j.country?.split('/').pop()
    const p: Profile = { avatar: j.avatar, country: cc && /^[A-Za-z]{2}$/.test(cc) ? cc.toUpperCase() : undefined }
    try {
      localStorage.setItem(key(username), JSON.stringify({ t: Date.now(), p }))
    } catch {}
    return p
  } catch {
    return {}
  }
}

export const flagEmoji = (cc: string) =>
  String.fromCodePoint(...[...cc.toUpperCase()].map((c) => 127397 + c.charCodeAt(0)))
