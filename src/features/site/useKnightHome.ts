import { useState } from 'react'
import { isHome, jumps, squareName, START } from './knight.ts'
import type { Spot } from './types.ts'

export function useKnightHome() {
  const [walk, setWalk] = useState<{ at: Spot; hops: number }>({ at: START, hops: 0 })
  const home = isHome(walk.at)
  return {
    ...walk,
    home,
    targets: home ? [] : jumps(walk.at).map(squareName),
    jump: (at: Spot) => setWalk((w) => ({ at, hops: w.hops + 1 })),
  }
}
