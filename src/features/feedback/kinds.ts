import type { FeedbackKind, Mood } from '../../../shared/feedback/types.ts'

export const ICON = { suggestion: 'bulb', bug: 'warn', praise: 'heart', other: 'navMessages' } as const
export const MOOD: Record<FeedbackKind, Mood> = { suggestion: 'neu', bug: 'neg', praise: 'pos', other: 'neu' }
