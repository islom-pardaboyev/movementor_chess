import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import { newsForCard, unreadNews } from '../../../shared/news/rules.ts'
import type { NewsItem } from '../../../shared/news/types.ts'
import { useAuth } from '../../lib/auth-context.tsx'
import { fetchNews } from '../news/api.ts'
import { NewsCard } from '../news/NewsCard.tsx'
import { readMarks, saveMarks } from '../news/seen.ts'
import { fetchBrief } from './api.ts'
import { MessagesCtx } from './context.ts'
import { MessageToast } from './MessageToast.tsx'
import type { MessagesState } from './types.ts'

const EVERY_MS = 60_000
const KEY = 'etyud:messages-announced'

function announced(uid: string): number {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as { uid: string; at: number } | null
    return s?.uid === uid ? s.at : 0
  } catch {
    return 0
  }
}
const remember = (uid: string, at: number) => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ uid, at }))
  } catch {}
}

export function MessagesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const onMessages = pathname === '/messages'
  const noCard = onMessages || pathname.startsWith('/admin')
  const [brief, setBrief] = useState<{ uid: string; unread: number } | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [round, setRound] = useState(0)
  const [news, setNews] = useState<{ uid: string; items: NewsItem[] | null; seen: number } | null>(null)
  const [card, setCard] = useState<{ uid: string; item: NewsItem } | null>(null)

  useEffect(() => {
    if (!user) return
    let live = true
    const born = Date.parse(user.metadata.creationTime ?? '') || 0
    const checkNews = async () => {
      try {
        const { items } = await fetchNews(user)
        if (!live) return
        const marks = readMarks(user.uid)
        const seen = Math.max(marks.seen, born)
        setNews({ uid: user.uid, items, seen })
        const next = newsForCard(items, Math.max(seen, marks.carded))
        if (next && !noCard) {
          saveMarks(user.uid, { carded: next.at })
          setCard({ uid: user.uid, item: next })
        } else {
          setCard((c) => {
            const item = c && items.find((i) => i.id === c.item.id)
            return item ? { uid: c.uid, item } : null
          })
        }
      } catch {
        if (live) setNews((n) => (n?.uid === user.uid ? n : { uid: user.uid, items: null, seen: 0 }))
      }
    }
    const check = async () => {
      try {
        const b = await fetchBrief(user)
        if (!live) return
        setBrief({ uid: user.uid, unread: b.unread })
        if (b.latest && b.latest.at > announced(user.uid)) {
          remember(user.uid, b.latest.at)
          if (!onMessages) setToast(b.latest.text)
        }
      } catch {}
    }
    const both = () => {
      void check()
      void checkNews()
    }
    both()
    const tick = () => document.visibilityState === 'visible' && both()
    const timer = setInterval(tick, EVERY_MS)
    document.addEventListener('visibilitychange', tick)
    return () => {
      live = false
      clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [user, onMessages, noCard, round])

  const dismissToast = useCallback(() => setToast(null), [])
  const refresh = useCallback(() => setRound((n) => n + 1), [])
  const mine = user && news?.uid === user.uid ? news : null
  const uid = user?.uid
  const markNewsSeen = useCallback(() => {
    setCard(null)
    setNews((n) => {
      const top = n?.items?.[0]?.at ?? 0
      if (!n || n.uid !== uid || top <= n.seen) return n
      saveMarks(n.uid, { seen: top })
      return { ...n, seen: top }
    })
  }, [uid])
  const value = useMemo<MessagesState>(
    () => ({
      unread: user && brief?.uid === user.uid ? brief.unread : 0,
      toast: user ? toast : null,
      dismissToast,
      refresh,
      news: mine?.items ?? null,
      newsFailed: !!mine && !mine.items,
      newsUnread: mine?.items ? unreadNews(mine.items, mine.seen) : 0,
      newsSeenAt: mine?.seen ?? 0,
      markNewsSeen,
    }),
    [user, brief, toast, dismissToast, refresh, mine, markNewsSeen],
  )
  return (
    <MessagesCtx.Provider value={value}>
      {children}
      {value.toast !== null && <MessageToast text={value.toast} onClose={dismissToast} />}
      {value.toast === null && !noCard && card && card.uid === user?.uid && (
        <NewsCard item={card.item} onClose={() => setCard(null)} />
      )}
    </MessagesCtx.Provider>
  )
}
