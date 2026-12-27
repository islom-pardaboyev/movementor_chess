import type { PlayerHit } from './types.ts'

interface Profile {
  username?: string
  url?: string
  name?: string
  country?: string
  status?: string
}

const known = new Map<string, PlayerHit | null>()

export function toHit(p: Profile): PlayerHit | null {
  if (!p.username || p.status?.startsWith('closed')) return null
  const shown = p.url?.split('/').pop()
  return {
    username: shown?.toLowerCase() === p.username.toLowerCase() ? shown : p.username,
    name: p.name,
    country: p.country?.split('/').pop(),
  }
}

export async function lookup(username: string, signal: AbortSignal): Promise<PlayerHit | null> {
  const kept = known.get(username)
  if (kept !== undefined) return kept
  const res = await fetch(`https://api.chess.com/pub/player/${encodeURIComponent(username)}`, { signal })
  if (!res.ok && res.status !== 404 && res.status !== 410) throw new Error(`chess.com ${res.status}`)
  const hit = res.ok ? toHit((await res.json()) as Profile) : null
  known.set(username, hit)
  return hit
}
