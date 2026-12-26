import type { CSSProperties } from 'react'
import type { WrappedData } from '../../../features/wrapped/types.ts'
import type { WrappedDict } from '../../../i18n/wrapped/index.ts'

export const vars = (v: Record<string, string | number>) => v as CSSProperties

export const dayOf = (t: WrappedDict, end: number) => {
  const date = new Date(end * 1000)
  return t.date(date.getDate(), date.getMonth())
}

export const spanOf = (t: WrappedDict, from: number, to: number) => {
  const a = new Date(from * 1000)
  const b = new Date(to * 1000)
  if (a.getMonth() !== b.getMonth()) return `${dayOf(t, from)} – ${dayOf(t, to)}`
  return a.getDate() === b.getDate() ? dayOf(t, to) : `${a.getDate()}–${dayOf(t, to)}`
}

export const clockOf = (seconds: number) => {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor(seconds / 60) % 60
  const s = String(seconds % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`
}

export const hourOf = (hour: number) => `${String(hour).padStart(2, '0')}:00`

export const openingName = (t: WrappedDict, name: string) => t.opening.names[name] ?? name

export function characterOf(d: WrappedData, t: WrappedDict) {
  const { attack, night } = d.style
  if (attack === null && night === null) return d.legend ? t.legend.names[d.legend.id] : t.style.name(null, null)
  return t.style.name(night === null ? null : night >= 50, attack === null ? null : attack >= 50)
}
