import type { User } from 'firebase/auth'
import type { NewsList } from '../../../shared/news/types.ts'
import { remember } from '../../lib/remember.ts'

let reader: User | null = null

const news = remember(5 * 60_000, async () => {
  const res = await fetch('/api/news', { headers: { authorization: `Bearer ${await reader!.getIdToken()}` } })
  if (!res.ok) throw new Error(`news ${res.status}`)
  return (await res.json()) as NewsList
})

export function fetchNews(user: User): Promise<NewsList> {
  reader = user
  return news.get(user.uid)
}

export const forgetNews = () => news.clear()
