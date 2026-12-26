import type { GameInfo, PositionEval } from '../analysis/types.ts'
import { inCloud, session } from './cloud.ts'
import {
  listAnalyzedGames,
  readAnalyses,
  readGame,
  removeAllGames,
  writeAnalysis,
  writeGame,
  writeLibrary,
} from './cloud-docs.ts'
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
async function getMany<T>(store: string, keys: string[]): Promise<(T | undefined)[]> {
  try {
    const tx = (await open()).transaction(store)
    return await Promise.all(
      keys.map(
        (key) =>
          new Promise<T | undefined>((res, rej) => {
            const r = tx.objectStore(store).get(key)
            r.onsuccess = () => res(r.result as T | undefined)
            r.onerror = () => rej(r.error)
          }),
      ),
    )
  } catch {
    return keys.map(() => undefined)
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

export async function loadAnalyses(ids: string[]): Promise<Map<string, PositionEval[] | null | undefined>> {
  const local = await getMany<PositionEval[] | null>('analyses', ids)
  const out = new Map(ids.map((id, i) => [id, local[i]]))
  const absent = ids.filter((id) => !out.get(id) && synced(id))
  if (!absent.length) return out
  const remote = await inCloud(async (s) => {
    const ask = absent.filter((id) => !missing.has(`${s.uid}/${id}`))
    if (!ask.length) return undefined
    const found = await readAnalyses(s, ask)
    for (const id of ask) if (!found.has(id)) missing.add(`${s.uid}/${id}`)
    return found
  })
  await Promise.all(
    [...(remote ?? [])].map(async ([id, { evals, prefs }]) => {
      out.set(id, evals)
      await put('analyses', id, evals)
      if (prefs) saveMeta(id, prefs)
    }),
  )
  return out
}

export const loadAnalysis = async (id: string) => (await loadAnalyses([id])).get(id)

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
    const ids = keys.filter(synced)
    const games = await getMany<GameInfo>('games', ids)
    games.forEach((game, i) => game && found.set(ids[i]!, game))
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
  const ids = keys.filter(synced)
  const [games, evals] = await Promise.all([
    getMany<GameInfo>('games', ids),
    getMany<PositionEval[] | null>('analyses', ids),
  ])
  await writeLibrary(
    s,
    games.flatMap((game, i) => (game ? [{ game, evals: evals[i], prefs: loadMeta(ids[i]!) }] : [])),
  )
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
