import type { Outcome, Puzzle, Tally } from './types.ts'

export type Results = ReadonlyMap<string, Outcome>

export function record(results: Results, id: string, outcome: Outcome): Results {
  if (results.get(id) === 'solved') return results
  return new Map(results).set(id, outcome)
}

export function tally(queue: readonly Puzzle[], results: Results): Tally {
  const out: Tally = { solved: 0, revealed: 0, skipped: 0 }
  for (const p of queue) {
    const r = results.get(p.id)
    if (r) out[r === 'solved' ? 'solved' : r === 'revealed' ? 'revealed' : 'skipped']++
  }
  return out
}

export const retryIds = (queue: readonly Puzzle[], results: Results): Set<string> =>
  new Set(queue.filter((p) => results.has(p.id) && results.get(p.id) !== 'solved').map((p) => p.id))

export const winSwing = (p: Pick<Puzzle, 'topWin' | 'loss'>): [number, number] => {
  const before = Math.max(0, Math.min(100, Math.round(p.topWin)))
  return [before, Math.max(0, Math.min(before, Math.round(p.topWin - p.loss)))]
}

export const moveNo = (ply: number) => Math.ceil(ply / 2)
