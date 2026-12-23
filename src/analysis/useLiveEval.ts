import { useEffect, useRef, useState } from 'react'
import { MODELS, settings, type Prefs } from '../lib/settings.ts'
import { Engine } from './engine.ts'
import type { PositionEval } from './types.ts'

export function useLiveEval(fens: string[], prefs: Prefs) {
  const [evals, setEvals] = useState<Record<string, PositionEval>>({})
  const [failed, setFailed] = useState(false)
  const [turn, setTurn] = useState(0)
  const engine = useRef<{ e: Engine; ready: Promise<void> } | null>(null)
  const busy = useRef(false)
  const next = [...fens].reverse().find((f) => !evals[f])

  useEffect(() => {
    if (!next || busy.current || failed) return
    busy.current = true
    if (!engine.current) {
      const e = new Engine(MODELS[prefs.model].url)
      engine.current = { e, ready: e.init(settings.multiPv) }
    }
    const current = engine.current
    void current.ready
      .then(() => current.e.evaluate(next, prefs.depth))
      .then((r) => {
        if (engine.current !== current) return
        busy.current = false
        setEvals((o) => ({ ...o, [next]: r }))
        setTurn((n) => n + 1)
      })
      .catch(() => setFailed(true))
  }, [next, turn, failed, prefs.model, prefs.depth])

  useEffect(
    () => () => {
      engine.current?.e.terminate()
      engine.current = null
      busy.current = false
    },
    [],
  )

  return { evals, failed }
}
