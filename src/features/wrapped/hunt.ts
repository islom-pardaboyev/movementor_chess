import { Engine } from '../../analysis/engine.ts'
import { MODELS } from '../../lib/settings.ts'
import { judge } from './judge.ts'
import type { BrilliantMove, Candidate, YearGame } from './types.ts'

const MAX_ENGINES = 4

export interface Hunted {
  checked: number
  best: BrilliantMove | null
}

export interface HuntEvents {
  progress: (state: Hunted) => void
  done: (state: Hunted) => void
  fail: () => void
}

export function hunt(games: YearGame[], from: Hunted, on: HuntEvents): () => void {
  let live = true
  let next = from.checked
  let { checked, best } = from
  const finished = new Set<number>()
  const engines: Engine[] = []
  const found: Promise<Candidate[]>[] = []
  const settle: ((list: Candidate[]) => void)[] = []
  for (let i = from.checked; i < games.length; i++) found[i] = new Promise((resolve) => (settle[i] = resolve))

  const stop = () => {
    live = false
    scanner.terminate()
    engines.forEach((e) => e.terminate())
  }
  const fail = () => {
    if (!live) return
    stop()
    on.fail()
  }
  const scanner = new Worker(new URL('./scan.worker.ts', import.meta.url), { type: 'module' })
  let scanned = from.checked
  scanner.onmessage = (e: MessageEvent<Candidate[]>) => settle[scanned++]?.(e.data)
  scanner.onerror = fail
  scanner.postMessage(games.slice(from.checked).map(({ id, side, outcome, sans }) => ({ id, side, outcome, sans })))

  const work = async (engine: Engine) => {
    await engine.init(1)
    while (live && next < games.length) {
      const i = next++
      for (const c of await found[i]!) {
        const move = await judge(c, games[i]!.sans, (fen, depth) => engine.evaluate(fen, depth))
        if (!live) return
        if (move && (!best || move.score > best.score)) best = move
      }
      finished.add(i)
      while (finished.delete(checked)) checked++
      on.progress({ checked, best })
    }
  }

  const size = Math.max(1, Math.min(MAX_ENGINES, (navigator.hardwareConcurrency || 2) - 1))
  for (let i = 0; i < size; i++) engines.push(new Engine(MODELS.lite.url))
  Promise.all(engines.map(work)).then(() => {
    if (!live) return
    stop()
    on.done({ checked: games.length, best })
  }, fail)
  return stop
}
