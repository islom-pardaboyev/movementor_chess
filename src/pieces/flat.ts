import type { PieceType } from './types.ts'

export interface FlatLayer {
  d: string
  tone?: 'body' | 'shade' | 'line' | number
  line?: number
}
export type FlatSet = Record<PieceType, FlatLayer[]>
export interface FlatTones {
  body: string
  shade: string
  outline: string
  line: string
  planes: string[]
}

const NEUTRAL: Record<'w' | 'b', FlatTones> = {
  w: {
    body: '#FFFFFF',
    shade: '#C9CDD5',
    outline: '#1B1D22',
    line: '#1B1D22',
    planes: ['#FFFFFF', '#F1F2F5', '#E0E3E8', '#CBCFD7', '#B4B9C4', '#9DA3B0', '#878E9C'],
  },
  b: {
    body: '#34373E',
    shade: '#1B1D21',
    outline: '#0B0C0E',
    line: '#EDEFF2',
    planes: ['#7B828F', '#626874', '#4E535D', '#3D4149', '#2E3138', '#212429', '#17191D'],
  },
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
export const mix = (a: string, b: string, t: number) => {
  const to = rgb(b)
  return (
    '#' +
    rgb(a)
      .map((v, i) =>
        Math.round(v + (to[i]! - v) * t)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
      .toUpperCase()
  )
}

export function flatTones(finish: string, color: 'w' | 'b', colors: string[]): FlatTones {
  if (finish === 'print') return NEUTRAL[color]
  const [light, dark, outline, line] = colors as [string, string, string, string]
  const planes =
    color === 'w'
      ? [
          mix(light, '#FFFFFF', 0.5),
          light,
          mix(light, dark, 0.4),
          mix(light, dark, 0.75),
          dark,
          mix(dark, outline, 0.14),
          mix(dark, outline, 0.26),
        ]
      : [
          mix(light, '#FFFFFF', 0.3),
          mix(light, '#FFFFFF', 0.14),
          light,
          mix(light, dark, 0.35),
          mix(light, dark, 0.65),
          dark,
          mix(dark, outline, 0.5),
        ]
  return { body: light, shade: dark, outline, line, planes }
}

export const toneColor = (tones: FlatTones, tone: FlatLayer['tone'] = 'body') =>
  typeof tone === 'number' ? tones.planes[tone]! : tones[tone]
