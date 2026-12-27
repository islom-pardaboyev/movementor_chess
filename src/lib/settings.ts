import { pushSetting } from './sync.ts'
import type { ModelId, Prefs } from './types.ts'

export type { ModelId, Prefs }
export const MODELS: Record<ModelId, { url: string; wasm: string; workers: number; mb: number }> = {
  lite: {
    url: '/engine/stockfish-19-lite-single.js',
    wasm: '/engine/stockfish-19-lite-single.wasm',
    workers: 6,
    mb: 2,
  },
  full: { url: '/engine/stockfish-19-single.js', wasm: '/engine/stockfish-19-single.wasm', workers: 2, mb: 99 },
}
export const DEPTHS = [8, 10, 12, 14, 16, 18, 20]
export const DEEP: Prefs = { model: 'full', depth: 18 }
export function estimateSeconds(model: ModelId, depth: number, positions: number): number {
  const perPos = 0.04 * 1.6 ** (depth - 8) * (model === 'full' ? 1.7 : 1)
  const workers = Math.max(1, Math.min(MODELS[model].workers, (navigator.hardwareConcurrency || 2) - 1))
  return (perPos * positions) / workers
}
const KEY = 'etyud:engine-prefs'
const VERSION = 2
const OLD_DEPTH = 12
const DEFAULT_DEPTH = 14

export function readPrefs(raw: string | null): Prefs {
  try {
    const p = JSON.parse(raw ?? '{}') as Partial<Prefs> & { v?: number }
    const model = p.model === 'full' ? 'full' : 'lite'
    const stale = !p.v && model === 'lite' && p.depth === OLD_DEPTH
    return { model, depth: !stale && DEPTHS.includes(p.depth ?? 0) ? p.depth! : DEFAULT_DEPTH }
  } catch {
    return { model: 'lite', depth: DEFAULT_DEPTH }
  }
}

export function loadPrefs(): Prefs {
  try {
    return readPrefs(localStorage.getItem(KEY))
  } catch {
    return readPrefs(null)
  }
}
export const savePrefs = (p: Prefs) => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...p, v: VERSION }))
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
