import type { GameInfo, PositionEval } from '../analysis/types.ts'
import { inCloud, session } from './cloud.ts'
import { listAnalyzedGames, readAnalysis, readGame, removeAllGames, writeAnalysis, writeGame } from './cloud-docs.ts'
import { loadMeta, saveMeta } from './settings.ts'
import { OWNER } from './sync.ts'
import type { Prefs } from './types.ts'

const NAME = 'etyud'
let dbp: Promise<IDBDatabase> | undefined

function open(): Promise<IDBDatabase> {
  dbp ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(NAME, 1)
    req.onupgradeneeded = () => {
      req.result.createObjectStore('games')
      req.result.createObjectStore('analyses')
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
  return dbp
}

async function get<T>(store: string, key: string): Promise<T | undefined> {
  try {
    const db = await open()
    return await new Promise((res, rej) => {
      const r = db.transaction(store).objectStore(store).get(key)
      r.onsuccess = () => res(r.result as T | undefined)
      r.onerror = () => rej(r.error)
    })
  } catch {
    return undefined
  }
}
async function put(store: string, key: string, value: unknown): Promise<void> {
  try {
    const db = await open()
    await new Promise<void>((res, rej) => {
      const tx = db.transaction(store, 'readwrite')
      tx.objectStore(store).put(value, key)
      tx.oncomplete = () => res()
      tx.onerror = () => rej(tx.error)
    })
  } catch {}
}

const synced = (id: string) => id !== 'sample'

export async function saveGame(g: GameInfo) {
  await put('games', g.id, g)
  if (synced(g.id)) void inCloud((s) => writeGame(s, g))
}

export async function loadGame(id: string): Promise<GameInfo | undefined> {
  const local = await get<GameInfo>('games', id)
  if (local || !synced(id)) return local
  const remote = await inCloud((s) => readGame(s, id))
  if (remote) await put('games', id, remote)
  return remote
}

export let analysesRev = 0

export async function saveAnalysis(id: string, evals: PositionEval[], prefs: Prefs) {
  await put('analyses', id, evals)
  analysesRev++
  if (!synced(id)) return
  const game = await get<GameInfo>('games', id)
  void inCloud((s) => writeAnalysis(s, id, evals, { game, prefs }))
}

const missing = new Set<string>()

export async function loadAnalysis(id: string): Promise<PositionEval[] | null | undefined> {
  const local = await get<PositionEval[] | null>('analyses', id)
  if (local || !synced(id)) return local
  const remote = await inCloud(async (s) => {
    const key = `${s.uid}/${id}`
    if (missing.has(key)) return undefined
    const found = await readAnalysis(s, id)
    if (!found) missing.add(key)
    return found
  })
  if (!remote) return local
  await put('analyses', id, remote.evals)
  if (remote.prefs) saveMeta(id, remote.prefs)
  return remote.evals
}

export async function analyzedGames(max: number): Promise<GameInfo[]> {
  const found = new Map<string, GameInfo>()
  const owner = localStorage.getItem(OWNER)
  const mine = !owner || owner === (await session())?.uid
  try {
    if (!mine) throw new Error('foreign cache')
    const db = await open()
    const keys = await new Promise<string[]>((res, rej) => {
      const r = db.transaction('analyses').objectStore('analyses').getAllKeys()
      r.onsuccess = () => res(r.result as string[])
      r.onerror = () => rej(r.error)
    })
    for (const id of keys.filter(synced)) {
      const game = await get<GameInfo>('games', id)
      if (game) found.set(id, game)
    }
  } catch {}
  for (const game of (await inCloud((s) => listAnalyzedGames(s, max))) ?? []) found.set(game.id, game)
  return [...found.values()].sort((a, b) => b.date - a.date).slice(0, max)
}

export async function uploadLocal(): Promise<void> {
  const db = await open()
  const keys = await new Promise<string[]>((res, rej) => {
    const r = db.transaction('games').objectStore('games').getAllKeys()
    r.onsuccess = () => res(r.result as string[])
    r.onerror = () => rej(r.error)
  })
  const s = await session()
  if (!s) return
  for (const id of keys.filter(synced)) {
    const game = await get<GameInfo>('games', id)
    if (!game) continue
    const evals = await get<PositionEval[] | null>('analyses', id)
    if (evals) await writeAnalysis(s, id, evals, { game, prefs: loadMeta(id), imported: true })
    else await writeGame(s, game)
  }
}

export async function clearAllGames() {
  try {
    const db = await open()
    await new Promise<void>((res, rej) => {
      const tx = db.transaction(['games', 'analyses'], 'readwrite')
      tx.objectStore('games').clear()
      tx.objectStore('analyses').clear()
      tx.oncomplete = () => res()
      tx.onerror = () => rej(tx.error)
    })
  } catch {}
  for (const k of Object.keys(localStorage)) if (k.startsWith('etyud:ameta:')) localStorage.removeItem(k)
  missing.clear()
  analysesRev++
  await inCloud((s) => removeAllGames(s))
}
