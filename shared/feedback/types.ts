export const KINDS = ['suggestion', 'bug', 'praise', 'other'] as const
export type FeedbackKind = (typeof KINDS)[number]

export const MOODS = ['pos', 'neu', 'neg'] as const
export type Mood = (typeof MOODS)[number]

export type FeedbackLang = 'uz' | 'en' | 'ru'
export type FeedbackStatus = 'new' | 'seen'

export interface Message {
  from: 'user' | 'admin'
  text: string
  at: number
}

export interface FeedbackRequest {
  kind: FeedbackKind
  mood: Mood
  text: string
  page: string
  lang: FeedbackLang
  replyEmail: string | null
}

export type FeedbackError = 'unauthorized' | 'maintenance' | 'bad-request' | 'limit' | 'full' | 'not-found' | 'server'

export interface FeedbackDoc {
  uid: string
  kind: FeedbackKind
  mood: Mood
  page: string
  lang: FeedbackLang
  replyTo: string | null
  status: FeedbackStatus
  createdAt: number
  messages: Message[]
  userReadAt: number
}

export interface FeedbackItem extends Omit<FeedbackDoc, 'uid' | 'userReadAt'> {
  id: string
  user: string
}

export interface MyThread {
  id: string
  kind: FeedbackKind
  page: string
  createdAt: number
  messages: Message[]
  unread: boolean
}

export interface FeedbackLimit {
  day: string
  count: number
}

export interface MyThreads {
  threads: MyThread[]
  unread: number
}

export interface MyBrief {
  unread: number
  latest: { at: number; text: string } | null
}

export interface FeedbackList {
  items: FeedbackItem[]
  truncated: boolean
}

export type FeedbackAction =
  | { action: 'status'; id: string; status: FeedbackStatus }
  | { action: 'reply'; id: string; text: string }
  | { action: 'remove'; id: string }

export interface FeedbackSummary {
  total: number
  new: number
  moods: Record<Mood, number>
  kinds: Record<FeedbackKind, number>
}

export interface FeedbackFilter {
  kind: FeedbackKind | 'all'
  status: FeedbackStatus | 'all'
}
