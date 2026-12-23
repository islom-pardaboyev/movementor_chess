import { pushSetting } from './sync.ts'
import type { ModelId, Prefs } from './types.ts'

export type { ModelId, Prefs }
export const MODELS: Record<ModelId, { url: string; wasm: string; workers: number; mb: number }> = {
  lite: {
    url: '/engine/stockfish-19-lite-single.js',
    wasm: '/engine/stockfish-19-lite-single.wasm',
    workers: 4,
    mb: 2,
  },
  full: { url: '/engine/stockfish-19-single.js', wasm: '/engine/stockfish-19-single.wasm', workers: 2, mb: 99 },
}
export const DEPTHS = [8, 10, 12, 14, 16, 18, 20]
export function estimateSeconds(model: ModelId, depth: number, positions: number): number {
  const perPos = 0.04 * 1.6 ** (depth - 8) * (model === 'full' ? 1.7 : 1)
  const workers = Math.max(1, Math.min(MODELS[model].workers, (navigator.hardwareConcurrency || 2) - 1))
  return (perPos * positions) / workers
}
const KEY = 'etyud:engine-prefs'
export function loadPrefs(): Prefs {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Prefs>
    return { model: p.model === 'full' ? 'full' : 'lite', depth: DEPTHS.includes(p.depth ?? 0) ? p.depth! : 12 }
  } catch {
    return { model: 'lite', depth: 12 }
  }
}
export const savePrefs = (p: Prefs) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(p))
    pushSetting('prefs')
  } catch {}
}
export const saveMeta = (id: string, p: Prefs) => {
  try {
    localStorage.setItem(`etyud:ameta:${id}`, JSON.stringify(p))
  } catch {}
}
export const loadMeta = (id: string): Prefs | null => {
  try {
    return JSON.parse(localStorage.getItem(`etyud:ameta:${id}`) ?? 'null') as Prefs | null
  } catch {
    return null
  }
}

export const settings = {
  multiPv: 3,
  archivePageSize: 10,
}
