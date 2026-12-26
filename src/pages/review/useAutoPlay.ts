import { useCallback, useEffect, useState } from 'react'

interface Controls {
  go: (ply: number) => void
  step: (d: 1 | -1) => void
  tryMove: (...ucis: string[]) => void
  select: (n: number) => void
}

export function useAutoPlay({ go, step, tryMove, select }: Controls) {
  const [auto, setAuto] = useState(0)
  useEffect(() => {
    if (!auto) return
    const timer = setTimeout(() => {
      step(1)
      setAuto(auto - 1)
    }, 900)
    return () => clearTimeout(timer)
  }, [auto, step])
  return {
    goTo: useCallback(
      (n: number) => {
        setAuto(0)
        go(n)
      },
      [go],
    ),
    stepBy: useCallback(
      (d: 1 | -1) => {
        setAuto(0)
        step(d)
      },
      [step],
    ),
    playMoves: useCallback(
      (...ucis: string[]) => {
        setAuto(0)
        tryMove(...ucis)
      },
      [tryMove],
    ),
    select: (n: number) => {
      setAuto(0)
      select(n)
    },
    replay: setAuto,
    playing: auto > 0,
  }
}
