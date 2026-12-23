import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import type { GameInfo } from '../../analysis/types.ts'
import { forgetName, pendingName } from '../../features/landing/pending.ts'
import { accountPrefs } from '../../features/preferences/store.ts'
import { ChessComError, fetchArchives, fetchMonth } from '../../lib/chesscom.ts'
import { settings } from '../../lib/settings.ts'
import { SYNCED_EVENT, setChesscomUser, syncAccount } from '../../lib/sync.ts'
import type { Status } from './types.ts'

const USER_KEY = 'etyud:chesscom-user'
const CACHE_KEY = 'etyud:games-cache'

interface Cached {
  me: string
  games: GameInfo[]
  archives: string[]
  next: number
  updated: string
}

function writeCache(value: Cached) {
  try {
    if (accountPrefs().auto) return localStorage.removeItem(CACHE_KEY)
    localStorage.setItem(CACHE_KEY, JSON.stringify(value))
  } catch {}
}

function readCache(user: string): Cached | null {
  try {
    const c = JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null') as Cached | null
    return c && c.me.toLowerCase() === user.toLowerCase() ? c : null
  } catch {
    return null
  }
}

const clock = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })

export function useGamesList(onReset: () => void, cached = false) {
  const entered = (useLocation().state as { user?: string } | null)?.user
  const [pending] = useState(pendingName)
  const [name, setName] = useState(() => entered ?? localStorage.getItem(USER_KEY) ?? '')
  const [me, setMe] = useState('')
  const [status, setStatus] = useState<Status>(() => (name.trim() || pending ? 'loading' : 'idle'))
  const [games, setGames] = useState<GameInfo[]>([])
  const [archives, setArchives] = useState<string[]>([])
  const [next, setNext] = useState(0)
  const [more, setMore] = useState(false)
  const [updated, setUpdated] = useState('')
  const run = useRef(0)

  const loadMonths = useCallback(async (list: string[], from: number, acc: GameInfo[], token: number) => {
    let i = from
    const out = [...acc]
    const start = out.length
    while (i < list.length && out.length - start < settings.archivePageSize) {
      out.push(...(await fetchMonth(list[i]!)))
      i++
      if (token !== run.current) return
    }
    setGames(out)
    setNext(i)
    setMore(i < list.length)
    return { games: out, next: i }
  }, [])

  const load = useCallback(
    async (username: string) => {
      const u = username.trim()
      if (!u) return
      const token = ++run.current
      setStatus('loading')
      setGames([])
      onReset()
      try {
        const list = await fetchArchives(u)
        if (token !== run.current) return
        await setChesscomUser(u)
        if (token !== run.current) return
        if (entered) history.replaceState({ ...(history.state as object), usr: null }, '')
        setMe(u)
        setArchives(list)
        const page = await loadMonths(list, 0, [], token)
        if (!page || token !== run.current) return
        setStatus('ok')
        const at = clock()
        setUpdated(at)
        writeCache({ me: u, archives: list, updated: at, ...page })
      } catch (e) {
        if (token !== run.current) return
        setStatus(e instanceof ChessComError && e.kind === 'notFound' ? 'notFound' : 'network')
      }
    },
    [loadMonths, onReset, entered],
  )

  useEffect(() => {
    let shown = localStorage.getItem(USER_KEY)
    const first = entered ?? shown
    const old = cached && !entered && !accountPrefs().auto && shown ? readCache(shown) : null
    if (old) {
      setMe(old.me)
      setGames(old.games)
      setArchives(old.archives)
      setNext(old.next)
      setMore(old.next < old.archives.length)
      setUpdated(old.updated)
      setStatus('ok')
    } else if (first && !(pending && !entered)) void load(first)
    let live = true
    if (pending && !entered) {
      void syncAccount().then(() => {
        if (!live) return
        forgetName()
        const u = localStorage.getItem(USER_KEY) || pending
        shown = u
        setName(u)
        void load(u)
      })
    }
    const onSynced = () => {
      const saved = localStorage.getItem(USER_KEY)
      if (!saved || saved === shown) return
      shown = saved
      setName(saved)
      void load(saved)
    }
    window.addEventListener(SYNCED_EVENT, onSynced)
    return () => {
      live = false
      window.removeEventListener(SYNCED_EVENT, onSynced)
    }
  }, [load, entered, cached, pending])

  async function fetchMore() {
    const token = ++run.current
    setStatus('loading')
    try {
      const page = await loadMonths(archives, next, games, token)
      if (!page || token !== run.current) return
      setStatus('ok')
    } catch {
      if (token === run.current) setStatus('network')
    }
  }

  return { name, setName, me, status, games, more, updated, load, fetchMore }
}
