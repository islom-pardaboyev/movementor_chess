import { useEffect, useRef, useState } from 'react'
import { MODELS, settings, type Prefs } from '../lib/settings.ts'
import { Engine } from './engine.ts'
import type { PositionEval } from './types.ts'

const LIVE_DEPTH = 18
const SHOW_FROM = 8

export function useLiveEval(fens: string[], prefs: Prefs) {
  const [evals, setEvals] = useState<Record<string, PositionEval>>({})
  const [failed, setFailed] = useState(false)
  const [turn, setTurn] = useState(0)
  const engine = useRef<{ e: Engine; ready: Promise<void> } | null>(null)
  const busy = useRef<{ fen: string; cut: boolean } | null>(null)
  const [done, setDone] = useState<ReadonlySet<string>>(new Set())
  const next = [...fens].reverse().find((f) => !done.has(f))

  useEffect(
    () => () => {
      engine.current?.e.terminate()
      engine.current = null
      busy.current = null
      setDone(new Set())
      setEvals({})
      setFailed(false)
    },
    [prefs.model],
  )

  useEffect(() => {
    if (!next || failed) return
    if (busy.current) {
      if (busy.current.fen !== next && !busy.current.cut) {
        busy.current.cut = true
        engine.current?.e.interrupt()
      }
      return
    }
    const job = { fen: next, cut: false }
    busy.current = job
    if (!engine.current) {
      const e = new Engine(MODELS[prefs.model].url)
      engine.current = { e, ready: e.init(settings.multiPv) }
    }
    const current = engine.current
    const publish = (r: PositionEval) => {
      if (engine.current === current && !job.cut && (r.lines[0]?.depth ?? 0) >= SHOW_FROM)
        setEvals((o) => ({ ...o, [job.fen]: r }))
    }
    void current.ready
      .then(() => (job.cut ? null : current.e.evaluate(job.fen, Math.max(prefs.depth, LIVE_DEPTH), publish)))
      .then((r) => {
        if (engine.current !== current) return
        busy.current = null
        if (r && !job.cut) {
          setDone((d) => new Set(d).add(job.fen))
          setEvals((o) => ({ ...o, [job.fen]: r }))
        }
        setTurn((n) => n + 1)
      })
      .catch(() => setFailed(true))
  }, [next, turn, failed, prefs.model, prefs.depth])

  return { evals, failed }
}
