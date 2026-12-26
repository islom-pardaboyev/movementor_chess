import { dayOf } from '../../../shared/admin/rules.ts'

export const formatDay = (ms: number | null) =>
  ms === null ? '—' : new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(ms)
export const formatUntil = (ms: number) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(ms)
export const formatCount = (n: number) => n.toLocaleString('en-US')

export function relativeDay(ms: number | null, today: string): { label: string; tone: 'today' | 'recent' | 'old' } {
  if (ms === null) return { label: 'No date', tone: 'old' }
  const day = dayOf(ms)
  if (day === today) return { label: 'Today', tone: 'today' }
  if (dayOf(ms + 86_400_000) === today) return { label: 'Yesterday', tone: 'recent' }
  const sameYear = day.slice(0, 4) === today.slice(0, 4)
  const format = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    ...(!sameYear && { year: 'numeric' }),
  })
  return { label: format.format(ms), tone: 'old' }
}
