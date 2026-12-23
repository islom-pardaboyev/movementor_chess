import type { FeedbackKind, Mood } from '../../../shared/feedback/types.ts'

export const KIND_NAMES: Record<FeedbackKind, string> = {
  suggestion: 'Suggestion',
  bug: 'Bug',
  praise: 'Liked it',
  other: 'Other',
}
export const MOOD_NAMES: Record<Mood, string> = { pos: 'Positive', neu: 'Neutral', neg: 'Negative' }

export const formatWhen = (ms: number, time = false) =>
  new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    ...(time && { hour: '2-digit', minute: '2-digit' }),
    timeZone: 'Asia/Tashkent',
  }).format(ms)
