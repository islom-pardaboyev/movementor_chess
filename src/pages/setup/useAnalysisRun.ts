import { useCallback, useEffect, useRef, useState } from 'react'
import { analyse, type Run } from '../../analysis/run.ts'
import type { PositionEval } from '../../analysis/types.ts'
import { saveAnalysis } from '../../lib/db.ts'
import { saveMeta } from '../../lib/settings.ts'
import type { Prefs } from '../../lib/types.ts'
import type { Phase } from './types.ts'

export function useAnalysisRun(id: string) {
  const [phase, setPhase] = useState<Phase>('setup')
  const [evals, setEvals] = useState<(PositionEval | undefined)[]>([])
  const [count, setCount] = useState(0)
  const [ready, setReady] = useState(false)
  const run = useRef<Run | null>(null)

  const cancel = useCallback(() => {
    run.current?.cancel()
    run.current = null
    setPhase('setup')
    setEvals([])
    setCount(0)
    setReady(false)
  }, [])

  useEffect(() => cancel, [id, cancel])

  const start = (gameId: string, fens: string[], prefs: Prefs) => {
    run.current?.cancel()
    setPhase('running')
    setEvals([])
    setCount(0)
    setReady(false)
    window.scrollTo(0, 0)
    const r = analyse(
      fens,
      prefs,
      (e, n) => {
        setEvals(e)
        setCount(n)
      },
      () => setReady(true),
    )
    run.current = r
    r.done
      .then(async (out) => {
        if (!out || run.current !== r) return
        await saveAnalysis(gameId, out, prefs)
        saveMeta(gameId, prefs)
        if (run.current === r) {
          setEvals(out)
          setCount(out.length)
          setPhase('done')
        }
      })
      .catch(() => {
        if (run.current === r) setPhase('error')
      })
  }

  return { phase, evals, count, ready, start, cancel }
}
