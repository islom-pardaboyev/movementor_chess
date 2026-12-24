import type { CSSProperties, ReactNode } from 'react'
import type { Grade } from '../../../features/wrapped/deck.ts'
import type { WrappedData } from '../../../features/wrapped/types.ts'
import type { WrappedDict } from '../../../i18n/wrapped/index.ts'
import { GradeMark } from './Art.tsx'
import { useCount } from './useCount.ts'

export interface CardProps {
  d: WrappedData
  t: WrappedDict
  share?: boolean
}

export const unit = (n: number) => `calc(var(--u) * ${Math.round(n * 100) / 100})`
export const sized = (n: number): CSSProperties => ({ fontSize: unit(n) })
export const vars = (v: Record<string, string | number>) => v as CSSProperties

export function Head({ grade, children }: { grade: Grade; children: ReactNode }) {
  return (
    <div className="wr-hd">
      <GradeMark grade={grade} />
      <span className="wr-hd__l">{children}</span>
    </div>
  )
}

export function BigNumber({ n, t, size, sign = '' }: { n: number; t: WrappedDict; size: number; sign?: string }) {
  const ref = useCount(n, (v) => sign + t.num(v))
  return (
    <span ref={ref} className="wr-num" style={sized(size)}>
      {sign + t.num(n)}
    </span>
  )
}
