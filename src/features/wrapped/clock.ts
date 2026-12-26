export interface Clocks {
  base: number
  increment: number
  left: number[]
}

export function clocksOf(pgn: string): Clocks | null {
  const control = /\[TimeControl "(\d+)(?:\+(\d+))?"\]/.exec(pgn)
  if (!control) return null
  const left = [...pgn.matchAll(/\[%clk (\d+):(\d+):(\d+(?:\.\d+)?)\]/g)].map(
    (m) => Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]),
  )
  return left.length ? { base: Number(control[1]), increment: Number(control[2] ?? 0), left } : null
}
