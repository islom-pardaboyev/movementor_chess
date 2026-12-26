import { isEmail, normalizeEmail } from '../../../shared/site/rules.ts'
import type { FeedbackAction, FeedbackItem, Message } from '../../../shared/feedback/types.ts'
import type { AdminAction } from './types.ts'

export interface Change<T> {
  apply: (list: T[]) => T[]
  undo: (list: T[]) => T[]
}

function restore<T>(now: T[], before: T[], at: number, key: (item: T) => string): T[] {
  const order = before.map(key)
  const item = before[at]!
  if (now.some((i) => key(i) === key(item))) return now
  const next = now.findIndex((i) => order.indexOf(key(i)) > at)
  return next < 0 ? [...now, item] : [...now.slice(0, next), item, ...now.slice(next)]
}

export function removal<T extends { id: string }>(list: T[], id: string): Change<T> {
  const at = list.findIndex((i) => i.id === id)
  return {
    apply: (now) => now.filter((i) => i.id !== id),
    undo: (now) => (at < 0 ? now : restore(now, list, at, (i) => i.id)),
  }
}

export function patch<T extends { id: string }, K extends keyof T>(
  list: T[],
  id: string,
  key: K,
  value: T[K],
): Change<T> {
  const before = list.find((i) => i.id === id)
  return {
    apply: (now) => now.map((i) => (i.id === id ? { ...i, [key]: value } : i)),
    undo: (now) => now.map((i) => (before && i.id === id && i[key] === value ? { ...i, [key]: before[key] } : i)),
  }
}

export function feedbackChange(list: FeedbackItem[], action: FeedbackAction, at: number): Change<FeedbackItem> {
  if (action.action === 'remove') return removal(list, action.id)
  if (action.action === 'status') return patch(list, action.id, 'status', action.status)
  const before = list.find((i) => i.id === action.id)
  const sent: Message = { from: 'admin', text: action.text, at }
  return {
    apply: (now) =>
      now.map((i) => (i.id === action.id ? { ...i, status: 'seen', messages: [...i.messages, sent] } : i)),
    undo: (now) =>
      now.map((i) =>
        i.id === action.id
          ? { ...i, status: before?.status ?? i.status, messages: i.messages.filter((m) => m !== sent) }
          : i,
      ),
  }
}

export function allowedChange(list: string[], action: AdminAction, own: string): Change<string> | null {
  if (action.action === 'maintenance') return null
  const email = normalizeEmail(action.email)
  const at = list.indexOf(email)
  const without = (now: string[]) => now.filter((e) => e !== email)
  if (action.action === 'disallow')
    return at < 0 ? null : { apply: without, undo: (now) => restore(now, list, at, (e) => e) }
  if (at >= 0 || !isEmail(email) || email === normalizeEmail(own)) return null
  return { apply: (now) => [...without(now), email], undo: without }
}
