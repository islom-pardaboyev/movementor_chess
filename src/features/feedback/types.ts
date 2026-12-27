export type { FeedbackError, FeedbackKind, FeedbackRequest, Mood } from '../../../shared/feedback/types.ts'

export type SendStatus = 'idle' | 'sending' | 'sent' | 'limit' | 'error'

export interface FeedbackState {
  canSend: boolean
  open: () => void
  sent: number
  from: string
  onSent: () => void
}

export const CRASH_NOTE_KEY = 'etyud:crash-note'
