import type { NewsItem } from '../../../shared/news/types.ts'

export type { MyBrief, MyThread, MyThreads, Message } from '../../../shared/feedback/types.ts'

export interface MessagesState {
  unread: number
  toast: string | null
  dismissToast: () => void
  news: NewsItem[] | null
  newsFailed: boolean
  newsUnread: number
  newsSeenAt: number
  markNewsSeen: () => void
  refresh: () => void
}
