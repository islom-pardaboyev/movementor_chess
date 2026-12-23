import { randomUUID } from 'node:crypto'
import { db } from './firebase-admin.ts'
import { applyNews, droppedImages } from '../shared/news/rules.ts'
import type { NewsAction, NewsItem, NewsList } from '../shared/news/types.ts'

const TTL = 30_000
const doc = () => db.doc('news/public')
const toItems = (d: { items?: NewsItem[] } | undefined) => d?.items ?? []
const imageDoc = (id: string) => db.doc(`newsImages/${id}`)
let cached: { at: number; list: NewsList } | null = null

export async function listNews(fresh = false): Promise<NewsList> {
  if (fresh || !cached || Date.now() - cached.at > TTL)
    cached = { at: Date.now(), list: { items: toItems((await doc().get()).data()) } }
  return cached.list
}

export async function changeNews(action: NewsAction): Promise<NewsList | 'not-found'> {
  const result = await db.runTransaction(async (tx) => {
    const before = toItems((await tx.get(doc())).data())
    const items = applyNews(before, action, Date.now(), randomUUID())
    if (!items) return 'not-found' as const
    tx.set(doc(), { items })
    for (const id of droppedImages(before, items)) tx.delete(imageDoc(id))
    return { items }
  })
  if (result !== 'not-found') cached = { at: Date.now(), list: result }
  return result
}

export async function saveImage(data: Buffer): Promise<string> {
  const id = randomUUID()
  await imageDoc(id).set({ data })
  return id
}

export async function readImage(id: string): Promise<Buffer | null> {
  return (await imageDoc(id).get()).data()?.data ?? null
}
