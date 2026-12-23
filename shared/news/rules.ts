import type { NewsAction, NewsDraft, NewsItem, NewsLang, NewsText } from './types.ts'

export const NEWS_LANGS: readonly NewsLang[] = ['uz', 'en', 'ru']
export const MAX_NEWS = 30
export const MAX_TITLE = 80
export const MAX_BODY = 600
const MAX_LINK = 300
export const MAX_IMAGE_BYTES = 700_000

export const isImageId = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f-]{36}$/.test(v)
export const imageUrl = (id: string) => `/api/news?image=${id}`

export function isWebp(b: Uint8Array): boolean {
  const tag = (from: number) => String.fromCharCode(...b.subarray(from, from + 4))
  return b.length > 12 && b.length <= MAX_IMAGE_BYTES && tag(0) === 'RIFF' && tag(8) === 'WEBP'
}

function texts(raw: unknown, max: number): NewsText | null {
  const r = raw as Record<string, unknown> | null
  const out = {} as NewsText
  for (const lang of NEWS_LANGS) {
    const v = r?.[lang]
    const s = typeof v === 'string' ? v.replace(/\r\n/g, '\n').trim() : ''
    if (!s || s.length > max) return null
    out[lang] = s
  }
  return out
}

export function cleanLink(raw: unknown): string | null | undefined {
  if (raw === null || raw === undefined) return null
  if (typeof raw !== 'string') return undefined
  const link = raw.trim()
  if (!link) return null
  if (link.length > MAX_LINK || /[\s\\]/.test(link)) return undefined
  if (link.startsWith('/')) return link.startsWith('//') ? undefined : link
  return link.startsWith('https://') && URL.canParse(link) ? link : undefined
}

export function parseDraft(raw: unknown): NewsDraft | null {
  const r = raw as Record<string, unknown> | null
  const title = texts(r?.title, MAX_TITLE)
  const text = texts(r?.text, MAX_BODY)
  const link = cleanLink(r?.link)
  const image = r?.image ?? null
  if (!title || !text || link === undefined || (image !== null && !isImageId(image))) return null
  return { title, text, link, image, important: r?.important === true }
}

export function parseNewsAction(body: unknown): NewsAction | null {
  const b = body as Record<string, unknown> | null
  const id = typeof b?.id === 'string' && b.id ? b.id : null
  if (b?.action === 'remove') return id ? { action: 'remove', id } : null
  const draft = parseDraft(b?.draft)
  if (!draft) return null
  if (b?.action === 'create') return { action: 'create', draft }
  return b?.action === 'update' && id ? { action: 'update', id, draft } : null
}

export function applyNews(items: NewsItem[], a: NewsAction, now: number, newId: string): NewsItem[] | null {
  if (a.action === 'create') return [{ ...a.draft, id: newId, at: now }, ...items].slice(0, MAX_NEWS)
  if (a.action === 'remove') return items.filter((i) => i.id !== a.id)
  if (!items.some((i) => i.id === a.id)) return null
  return items.map((i) => (i.id === a.id ? { ...a.draft, id: i.id, at: i.at } : i))
}

export const unreadNews = (items: NewsItem[], since: number) => items.filter((i) => i.at > since).length

export const newsForCard = (items: NewsItem[], since: number): NewsItem | null =>
  items.find((i) => i.important && i.at > since) ?? null

export function droppedImages(before: NewsItem[], after: NewsItem[]): string[] {
  const kept = new Set(after.map((i) => i.image))
  return before.flatMap((i) => (i.image && !kept.has(i.image) ? [i.image] : []))
}
