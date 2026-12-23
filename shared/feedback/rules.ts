import { isEmail, normalizeEmail } from '../site/rules.ts'
import {
  KINDS,
  MOODS,
  type FeedbackDoc,
  type FeedbackFilter,
  type FeedbackItem,
  type FeedbackKind,
  type FeedbackLang,
  type FeedbackLimit,
  type FeedbackRequest,
  type FeedbackSummary,
  type Message,
  type Mood,
  type MyThread,
} from './types.ts'

const MIN_TEXT = 3
export const MAX_TEXT = 1000
const MAX_PAGE = 120
export const MAX_MESSAGES = 50
export const MAX_NEW_PER_DAY = 10
export const MAX_PER_DAY = 40
export const MAX_LIST = 500
export const MAX_MINE = 100

const LANGS: readonly FeedbackLang[] = ['uz', 'en', 'ru']
const has = <T extends string>(list: readonly T[], v: unknown): v is T => list.includes(v as T)

export function cleanPage(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const path = raw.split(/[?#]/)[0]!
  if (!path.startsWith('/')) return null
  const parts = path.split('/').map((p, i, all) => (all[1] === 'review' && i === 2 ? ':id' : p))
  return parts.join('/').slice(0, MAX_PAGE)
}

export function cleanText(raw: unknown): string | null {
  const text = (typeof raw === 'string' ? raw : '').replace(/\r\n/g, '\n').trim()
  return text.length >= MIN_TEXT && text.length <= MAX_TEXT ? text : null
}

export function parseFeedback(body: unknown): FeedbackRequest | null {
  const b = body as Record<string, unknown> | null
  if (!b || typeof b !== 'object') return null
  const { kind, mood, lang } = b
  if (!has(KINDS, kind) || !has(MOODS, mood) || !has(LANGS, lang)) return null
  const page = cleanPage(b.page)
  const text = cleanText(b.text)
  if (page === null || text === null) return null
  let replyEmail: string | null = null
  if (b.replyEmail !== null && b.replyEmail !== undefined) {
    if (typeof b.replyEmail !== 'string') return null
    const email = normalizeEmail(b.replyEmail)
    if (!isEmail(email) || email.length > 200) return null
    replyEmail = email
  }
  return { kind, mood, text, page, lang, replyEmail }
}

export function parseReply(body: unknown): { id: string; text: string } | null {
  const b = body as Record<string, unknown> | null
  const text = cleanText(b?.text)
  const id = b?.id
  if (text === null || typeof id !== 'string' || !id || id.length > 100 || id.includes('/')) return null
  return { id, text }
}

export function nextLimit(prev: FeedbackLimit | undefined, day: string, cap: number): FeedbackLimit | null {
  const count = prev?.day === day ? prev.count : 0
  return count >= cap ? null : { day, count: count + 1 }
}

export const hasUnread = (messages: Message[], userReadAt: number) =>
  messages.some((m) => m.from === 'admin' && m.at > userReadAt)

export function latestUnread(messages: Message[], userReadAt: number): Message | null {
  return messages.filter((m) => m.from === 'admin' && m.at > userReadAt).at(-1) ?? null
}

export const sortThreads = <T extends { messages: Message[] }>(threads: T[]): T[] =>
  [...threads].sort((a, b) => (b.messages.at(-1)?.at ?? 0) - (a.messages.at(-1)?.at ?? 0))

export const unreadCount = (threads: Pick<MyThread, 'unread'>[]) => threads.filter((t) => t.unread).length

export function summarize(items: FeedbackItem[]): FeedbackSummary {
  const moods = Object.fromEntries(MOODS.map((m) => [m, 0])) as Record<Mood, number>
  const kinds = Object.fromEntries(KINDS.map((k) => [k, 0])) as Record<FeedbackKind, number>
  let fresh = 0
  for (const i of items) {
    kinds[i.kind]++
    moods[i.mood]++
    if (i.status === 'new') fresh++
  }
  return { total: items.length, new: fresh, moods, kinds }
}

export function moodShares(moods: Record<Mood, number>): Record<Mood, number> {
  const total = moods.pos + moods.neu + moods.neg
  if (!total) return { pos: 0, neu: 0, neg: 0 }
  const pos = Math.round((moods.pos / total) * 100)
  const neg = Math.round((moods.neg / total) * 100)
  return { pos, neg, neu: 100 - pos - neg }
}

export function filterFeedback(items: FeedbackItem[], { kind, status }: FeedbackFilter): FeedbackItem[] {
  return items
    .filter((i) => (kind === 'all' || i.kind === kind) && (status === 'all' || i.status === status))
    .sort((a, b) => b.createdAt - a.createdAt)
}

export type ThreadResult = { ok: true; doc: FeedbackDoc } | { ok: false; error: 'not-found' | 'full' }

const grow = (doc: FeedbackDoc, m: Message): ThreadResult =>
  doc.messages.length >= MAX_MESSAGES
    ? { ok: false, error: 'full' }
    : { ok: true, doc: { ...doc, messages: [...doc.messages, m] } }

export function userReply(doc: FeedbackDoc | undefined, uid: string, text: string, now: number): ThreadResult {
  if (!doc || doc.uid !== uid) return { ok: false, error: 'not-found' }
  const r = grow(doc, { from: 'user', text, at: now })
  return r.ok ? { ok: true, doc: { ...r.doc, status: 'new', userReadAt: now } } : r
}

export function adminReply(doc: FeedbackDoc | undefined, text: string, now: number): ThreadResult {
  if (!doc) return { ok: false, error: 'not-found' }
  const r = grow(doc, { from: 'admin', text, at: now })
  return r.ok ? { ok: true, doc: { ...r.doc, status: 'seen' } } : r
}

export function markRead(doc: FeedbackDoc | undefined, uid: string, now: number): ThreadResult {
  if (!doc || doc.uid !== uid) return { ok: false, error: 'not-found' }
  if (!hasUnread(doc.messages, doc.userReadAt)) return { ok: true, doc }
  return { ok: true, doc: { ...doc, userReadAt: Math.max(doc.userReadAt, now) } }
}
