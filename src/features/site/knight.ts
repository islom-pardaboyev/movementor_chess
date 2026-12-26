import type { Spot } from './types.ts'

export const START: Spot = { x: 8, y: 2 }
export const HOME: Spot = { x: 5, y: 4 }
export const SHORTEST = 3

const JUMPS = [
  [1, 2],
  [2, 1],
  [-1, 2],
  [-2, 1],
  [1, -2],
  [2, -1],
  [-1, -2],
  [-2, -1],
] as const

export const jumps = ({ x, y }: Spot): Spot[] =>
  JUMPS.map(([a, b]) => ({ x: x + a, y: y + b })).filter((p) => p.x >= 0 && p.x < 8 && p.y >= 0 && p.y < 8)

export const isHome = (at: Spot) => at.x === HOME.x && at.y === HOME.y

export const squareName = ({ x, y }: Spot) => 'abcdefgh'[x]! + (8 - y)
