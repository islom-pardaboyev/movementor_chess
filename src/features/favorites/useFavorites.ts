import type { User } from 'firebase/auth'
import { useEffect, useState } from 'react'
import { readFavorites, writeFavorites } from './store.ts'

const LOCAL = 'etyud:favorites'
const cacheKey = (uid: string) => `${LOCAL}:${uid}`

function load(key: string): string[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
    return Array.isArray(v) ? v.filter((i): i is string => typeof i === 'string') : []
  } catch {
    return []
  }
}
const save = (key: string, ids: string[]) => localStorage.setItem(key, JSON.stringify(ids))

export function useFavorites(user: User | null) {
  const key = user ? cacheKey(user.uid) : LOCAL
  const [state, setState] = useState(() => ({ key, ids: load(key), offline: false }))
  if (state.key !== key) setState({ key, ids: load(key), offline: false })

  useEffect(() => {
    if (!user) return
    let live = true
    void (async () => {
      try {
        const remote = await readFavorites(user)
        const pending = load(LOCAL)
        if (pending.length) {
          await writeFavorites(user, { add: pending })
          localStorage.removeItem(LOCAL)
        }
        const ids = [...new Set([...remote, ...pending])]
        save(key, ids)
        if (live) setState({ key, ids, offline: false })
      } catch {
        if (live) setState((s) => ({ ...s, offline: true }))
      }
    })()
    return () => {
      live = false
    }
  }, [user, key])

  const toggle = (id: string) => {
    const had = state.ids.includes(id)
    const ids = had ? state.ids.filter((i) => i !== id) : [...state.ids, id]
    save(key, ids)
    setState({ ...state, ids })
    if (!user) return
    writeFavorites(user, had ? { remove: id } : { add: [id] }).catch(() => {
      if (!had) save(LOCAL, [...new Set([...load(LOCAL), id])])
      setState((s) => ({ ...s, offline: true }))
    })
  }

  return { favs: state.ids, toggle, offline: state.offline }
}
