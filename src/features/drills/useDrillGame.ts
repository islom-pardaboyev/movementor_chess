import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { isFeasible } from '../../../shared/drills/rules.ts'
import { Engine } from '../../analysis/engine.ts'
import { lineWin } from '../../analysis/winpct.ts'
import { MODELS } from '../../lib/settings.ts'
import type { ModelId } from '../../lib/types.ts'
import { replay, sanMove, STRENGTHS, toMove, undoMoves } from './game.ts'
import type { DrillGame, Setup, Strength } from './types.ts'

type Search = (skill: number, depth: number, fen: string) => Promise<string | null>

export function useDrillGame(setup: Setup, strength: Strength, model: ModelId): DrillGame {
  const [moves, setMoves] = useState<string[]>([])
  const [hint, setHint] = useState<[string, string] | null>(null)
  const [failed, setFailed] = useState<ModelId | null>(null)
  const engineError = failed === model
  const search = useRef<Search | null>(null)
  const judge = useRef<((fen: string) => Promise<number>) | null>(null)
  const [judged, setJudged] = useState<{ fen: string; passed: boolean } | null>(null)

  const line = setup.solution ?? null
  const scripted = line !== null

  useEffect(() => {
    if (scripted) return
    const e = new Engine(MODELS[model].url)
    let queue: Promise<unknown> = e.init(1)
    queue.then(
      () => setFailed(null),
      () => setFailed(model),
    )
    search.current = (skill, depth, fen) => {
      const next = queue.then(() => e.bestMove(fen, skill, depth))
      queue = next
      return next
    }
    judge.current = (fen) => {
      const next = queue.then(async () => lineWin((await e.evaluate(fen, STRENGTHS.max.depth)).lines[0]))
      queue = next
      return next
    }
    return () => {
      search.current = null
      judge.current = null
      e.terminate()
    }
  }, [scripted, model])

  const { game, user, status: reached } = useMemo(() => replay(setup, moves), [setup, moves])
  const fen = game.fen()
  const history = useMemo(() => game.history({ verbose: true }), [game])
  const verdictAtLimit = judged?.fen === fen ? (judged.passed ? 'passed' : 'failed') : 'limit'
  const status = reached === 'limit' ? verdictAtLimit : reached
  const thinking = status === 'playing' && game.turn() !== user

  useEffect(() => {
    if (!thinking) return
    let live = true
    let timer: ReturnType<typeof setTimeout> | undefined
    const due = Date.now() + 500 + Math.random() * 400
    const answer = (m: string) => {
      timer = setTimeout(() => setMoves((list) => [...list, m]), Math.max(0, due - Date.now()))
    }
    const reply = line?.[moves.length]
    if (reply) answer(sanMove(fen, reply))
    else {
      const { skill, depth } = STRENGTHS[strength]
      void search
        .current?.(skill, depth, fen)
        .then((m) => {
          if (live && m) answer(m)
        })
        .catch(() => live && setFailed(model))
    }
    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [thinking, fen, strength, line, moves.length, model])

  useEffect(() => {
    if (reached !== 'limit') return
    let live = true
    void judge
      .current?.(fen)
      .then((white) => {
        const userWin = user === 'w' ? white : 100 - white
        if (live) setJudged({ fen, passed: isFeasible('draw', userWin) })
      })
      .catch(() => live && setFailed(model))
    return () => {
      live = false
    }
  }, [reached, fen, user, model])

  const play = useCallback<DrillGame['play']>(
    (from, to, promotion) => {
      if (status !== 'playing' || game.turn() !== user) return
      setHint(null)
      setMoves((list) => [...list, from + to + (promotion ?? '')])
    },
    [status, game, user],
  )
  const undo = () => {
    setHint(null)
    setMoves(undoMoves)
  }
  const restart = () => {
    setHint(null)
    setMoves([])
  }
  const current = useRef(fen)
  useEffect(() => {
    current.current = fen
  }, [fen])
  const askHint = () => {
    if (status !== 'playing' || thinking) return
    const answer = line?.[moves.length]
    if (answer) {
      const m = toMove(sanMove(fen, answer))
      return setHint([m.from, m.to])
    }
    const { skill, depth } = STRENGTHS.max
    void search
      .current?.(skill, depth, fen)
      .then((m) => {
        if (m && current.current === fen) setHint([toMove(m).from, toMove(m).to])
      })
      .catch(() => setFailed(model))
  }

  const lastMove = moves.at(-1)
  return {
    fen,
    user,
    last: lastMove ? [toMove(lastMove).from, toMove(lastMove).to] : null,
    sans: history.map((m) => m.san),
    moves: history,
    status,
    thinking: thinking || status === 'limit',
    engineError,
    hint,
    play,
    undo,
    restart,
    askHint,
  }
}
