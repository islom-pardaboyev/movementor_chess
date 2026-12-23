import { createContext, useContext } from 'react'
import type { MessagesState } from './types.ts'

export const MessagesCtx = createContext<MessagesState>({
  unread: 0,
  toast: null,
  dismissToast: () => {},
  news: null,
  newsFailed: false,
  newsUnread: 0,
  newsSeenAt: 0,
  markNewsSeen: () => {},
  refresh: () => {},
})
export const useMessages = () => useContext(MessagesCtx)
