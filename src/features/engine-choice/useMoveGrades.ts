import type { Move } from 'chess.js'
import { useMemo, useState } from 'react'
import { classify } from '../../analysis/classify.ts'
import { useLiveEval } from '../../analysis/useLiveEval.ts'
import { loadPrefs } from '../../lib/settings.ts'
import type { ModelId } from '../../lib/types.ts'

export function useMoveGrades(start: string, moves: Move[], model: ModelId | null) {
  const [prefs] = useState(loadPrefs)
  const fens = useMemo(() => [start, ...moves.map((m) => m.after)], [start, moves])
  const { evals, failed } = useLiveEval(model ? fens : [], { ...prefs, model: model ?? 'lite' })
  const rows = useMemo(
    () =>
      model
        ? classify(
            moves,
            fens,
            fens.map((f) => evals[f]),
          )
        : [],
    [model, moves, fens, evals],
  )
  return { rows, evals, failed }
}
