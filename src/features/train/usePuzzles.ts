import { useEffect, useState } from 'react'
import { analyzedGames } from '../../lib/db.ts'
import { loadComplete } from '../../lib/game.ts'
import { buildPuzzles } from './puzzles.ts'
import type { Puzzle, PuzzlesState } from './types.ts'

const GAMES = 20

export function usePuzzles(): PuzzlesState {
  const [state, setState] = useState<PuzzlesState>({ status: 'loading' })
  useEffect(() => {
    let live = true
    void (async () => {
      try {
        const games = await analyzedGames(GAMES)
        const lists = await Promise.all(
          games.map(async (g) => {
            const evals = await loadComplete(g)
            return evals ? buildPuzzles(g, evals) : []
          }),
        )
        if (live) setState({ status: 'ready', puzzles: lists.flat() as Puzzle[] })
      } catch {
        if (live) setState({ status: 'error' })
      }
    })()
    return () => {
      live = false
    }
  }, [])
  return state
}
