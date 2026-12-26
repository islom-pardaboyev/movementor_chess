import type { Line, PositionEval } from './types.ts'

export function winPct(cp: number): number {
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1)
}

export function lineWin(line: Line | undefined): number {
  if (!line) return 50
  if (line.mate !== undefined) return line.mate > 0 ? 100 : line.mate < 0 ? 0 : 50
  return winPct(line.cp ?? 0)
}

export function formatEval(line: Line | undefined): string {
  if (!line) return '0.0'
  if (line.mate !== undefined) return line.mate === 0 ? '0.0' : `${line.mate < 0 ? '-' : ''}M${Math.abs(line.mate)}`
  const v = (line.cp ?? 0) / 100
  return `${v > 0 ? '+' : ''}${v.toFixed(1)}`
}

export function winsOf(evals: (PositionEval | undefined)[], total: number): number[] {
  const out: number[] = []
  while (out.length < total && evals[out.length]) out.push(lineWin(evals[out.length]!.lines[0]))
  return out
}
