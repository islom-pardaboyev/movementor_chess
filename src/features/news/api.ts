import type { User } from 'firebase/auth'
import type { NewsList } from '../../../shared/news/types.ts'

export async function fetchNews(user: User): Promise<NewsList> {
  const res = await fetch('/api/news', { headers: { authorization: `Bearer ${await user.getIdToken()}` } })
  if (!res.ok) throw new Error(`news ${res.status}`)
  return (await res.json()) as NewsList
}
