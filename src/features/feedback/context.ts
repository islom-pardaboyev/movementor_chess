import { createContext, useContext } from 'react'
import type { FeedbackState } from './types.ts'

export const FeedbackCtx = createContext<FeedbackState>({ canSend: false, open: () => {}, sent: 0 })
export const useFeedback = () => useContext(FeedbackCtx)
