import type { FeedbackItem, FeedbackKind, Mood } from '../../../shared/feedback/types.ts'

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

export const KIND_ICON = { suggestion: 'bulb', bug: 'warn', praise: 'heart', other: 'navMessages' } as const

export const answered = (i: FeedbackItem) => i.messages.some((m) => m.from === 'admin')
export const needsReply = (i: FeedbackItem) => i.kind !== 'praise' && !answered(i)

export const QUICK_REPLIES: Record<FeedbackItem['lang'], string[]> = {
  uz: [
    'Rahmat, tuzatdik. Sahifani yangilab köring.',
    'Tekşiryapmiz, natijasini şu yerga yozamiz.',
    'Rahmat! Taklifni röyxatga qöşdik.',
  ],
  en: [
    'Thanks, we fixed it. Please reload the page.',
    'We are checking it and will write here.',
    'Thank you! We added the idea to our list.',
  ],
  ru: [
    'Спасибо, исправили. Обновите страницу.',
    'Проверяем, напишем результат здесь.',
    'Спасибо! Добавили идею в список.',
  ],
}
export const LANG_NAMES: Record<FeedbackItem['lang'], string> = { uz: 'Uzbek', en: 'English', ru: 'Russian' }
