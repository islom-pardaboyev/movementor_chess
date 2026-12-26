import { useEffect, useState } from 'react'
import { loadPuzzles } from './loadPuzzles.ts'
import type { PuzzlesState } from './types.ts'

export function usePuzzles(): PuzzlesState {
  const [state, setState] = useState<PuzzlesState>({ status: 'loading' })
  useEffect(() => {
    let live = true
    loadPuzzles().then(
      (puzzles) => live && setState({ status: 'ready', puzzles }),
      () => live && setState({ status: 'error' }),
    )
    return () => {
      live = false
    }
  }, [])
  return state
}
