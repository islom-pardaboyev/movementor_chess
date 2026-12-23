import { MODELS, settings, type Prefs } from '../lib/settings.ts'
import { Engine } from './engine.ts'
import type { PositionEval } from './types.ts'

export interface Run {
  done: Promise<PositionEval[] | null>
  cancel: () => void
}

export function analyse(
  fens: string[],
  prefs: Prefs,
  onProgress: (evals: (PositionEval | undefined)[], count: number) => void,
  onReady?: () => void,
): Run {
  const model = MODELS[prefs.model]
  const n = Math.max(1, Math.min(model.workers, (navigator.hardwareConcurrency || 2) - 1))
  const engines: Engine[] = []
  let live = true
  let stop = () => {}
  const cancelled = new Promise<null>((resolve) => {
    stop = () => resolve(null)
  })
  const kill = () => engines.forEach((e) => e.terminate())
  const work = async () => {
    for (let i = 0; i < n; i++) engines.push(new Engine(model.url))
    await Promise.all(engines.map((e) => e.init(settings.multiPv)))
    if (live) onReady?.()
    const out: (PositionEval | undefined)[] = new Array(fens.length).fill(undefined)
    let next = 0
    let count = 0
    await Promise.all(
      engines.map(async (e) => {
        while (live && next < fens.length) {
          const i = next++
          out[i] = await e.evaluate(fens[i]!, prefs.depth)
          if (!live) return
          onProgress([...out], ++count)
        }
      }),
    )
    return out as PositionEval[]
  }
  return {
    done: Promise.race([work(), cancelled]).finally(() => {
      live = false
      kill()
    }),
    cancel: () => {
      live = false
      stop()
    },
  }
}
