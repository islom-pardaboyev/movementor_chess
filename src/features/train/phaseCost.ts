import { PHASES, type Phase } from '../../analysis/phases.ts'
import type { Puzzle } from './types.ts'

export type PhaseCost = Record<Phase, { count: number; drop: number }>

export function phaseCost(puzzles: Pick<Puzzle, 'phase' | 'loss'>[]): PhaseCost {
  const of = (phase: Phase) => {
    const list = puzzles.filter((p) => p.phase === phase)
    const sum = list.reduce((n, p) => n + p.loss, 0)
    return { count: list.length, drop: list.length ? Math.round(sum / list.length) : 0 }
  }
  return { opening: of('opening'), middlegame: of('middlegame'), endgame: of('endgame') }
}

export function worstPhase(cost: PhaseCost): Phase | null {
  const worst = PHASES.reduce((a, b) => (cost[b].drop > cost[a].drop ? b : a))
  return cost[worst].count ? worst : null
}
