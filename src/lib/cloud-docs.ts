import type * as Fs from 'firebase/firestore/lite'
import type { GameInfo, PositionEval } from '../analysis/types.ts'
import { chunk } from './chunk.ts'
import type { Prefs } from './types.ts'

export interface Session {
  fs: typeof Fs
  db: Fs.Firestore
  uid: string
}

const MAX_EVALS = 900_000
const IN_LIMIT = 10
const BATCH_OPS = 400
const BATCH_CHARS = 4_000_000

const ref = (s: Session, kind: 'games' | 'analyses' | 'meta', id: string) => s.fs.doc(s.db, 'users', s.uid, kind, id)

const clean = <T>(v: T) => JSON.parse(JSON.stringify(v)) as T

export async function writeGame(s: Session, game: GameInfo) {
  await s.fs.setDoc(ref(s, 'games', game.id), { game: clean(game), updatedAt: s.fs.serverTimestamp() }, { merge: true })
}

export async function readGame(s: Session, id: string): Promise<GameInfo | undefined> {
  return (await s.fs.getDoc(ref(s, 'games', id))).data()?.game as GameInfo | undefined
}

type Extra = { game?: GameInfo; prefs?: Prefs | null; imported?: boolean }

function addAnalysis(s: Session, batch: Fs.WriteBatch, id: string, evals: string, extra: Extra) {
  batch.set(ref(s, 'analyses', id), { evals, updatedAt: s.fs.serverTimestamp() })
  batch.set(
    ref(s, 'games', id),
    {
      ...(extra.game && { game: clean(extra.game) }),
      ...(extra.prefs && { model: extra.prefs.model, depth: extra.prefs.depth }),
      ...(extra.imported ? { imported: true } : { analyzedAt: s.fs.serverTimestamp() }),
      updatedAt: s.fs.serverTimestamp(),
    },
    { merge: true },
  )
}

export async function writeAnalysis(s: Session, id: string, evals: PositionEval[], extra: Extra) {
  const json = JSON.stringify(evals)
  if (json.length > MAX_EVALS) return
  const batch = s.fs.writeBatch(s.db)
  addAnalysis(s, batch, id, json, extra)
  await batch.commit()
}

export async function writeLibrary(
  s: Session,
  entries: { game: GameInfo; evals?: PositionEval[] | null; prefs: Prefs | null }[],
) {
  let batch = s.fs.writeBatch(s.db)
  let ops = 0
  let chars = 0
  for (const { game, evals, prefs } of entries) {
    const json = evals ? JSON.stringify(evals) : ''
    if (json.length > MAX_EVALS) continue
    const size = json.length + game.pgn.length
    if (ops && (ops + 2 > BATCH_OPS || chars + size > BATCH_CHARS)) {
      await batch.commit()
      batch = s.fs.writeBatch(s.db)
      ops = 0
      chars = 0
    }
    if (json) addAnalysis(s, batch, game.id, json, { game, prefs, imported: true })
    else batch.set(ref(s, 'games', game.id), { game: clean(game), updatedAt: s.fs.serverTimestamp() }, { merge: true })
    ops += json ? 2 : 1
    chars += size
  }
  if (ops) await batch.commit()
}

async function readMany(s: Session, kind: 'games' | 'analyses', ids: string[]) {
  const col = s.fs.collection(s.db, 'users', s.uid, kind)
  const snaps = await Promise.all(
    chunk(ids, IN_LIMIT).map((part) => s.fs.getDocs(s.fs.query(col, s.fs.where(s.fs.documentId(), 'in', part)))),
  )
  return new Map(snaps.flatMap((snap) => snap.docs.map((d) => [d.id, d.data()] as const)))
}

export async function readAnalyses(s: Session, ids: string[]) {
  const analyses = await readMany(s, 'analyses', ids)
  const games = await readMany(s, 'games', [...analyses.keys()])
  const found = new Map<string, { evals: PositionEval[]; prefs: Prefs | null }>()
  for (const [id, data] of analyses) {
    if (!data.evals) continue
    const meta = games.get(id)
    const prefs = meta?.model && meta.depth ? ({ model: meta.model, depth: meta.depth } as Prefs) : null
    try {
      found.set(id, { evals: JSON.parse(data.evals as string) as PositionEval[], prefs })
    } catch {}
  }
  return found
}

export async function listAnalyzedGames(s: Session, max: number): Promise<GameInfo[]> {
  const q = s.fs.query(
    s.fs.collection(s.db, 'users', s.uid, 'games'),
    s.fs.orderBy('analyzedAt', 'desc'),
    s.fs.limit(max),
  )
  const snap = await s.fs.getDocs(q)
  return snap.docs.flatMap((d) => {
    const game = d.data().game as GameInfo | undefined
    return game ? [game] : []
  })
}

export async function removeAllGames(s: Session) {
  for (const kind of ['games', 'analyses'] as const) {
    const snap = await s.fs.getDocs(s.fs.collection(s.db, 'users', s.uid, kind))
    for (let i = 0; i < snap.docs.length; i += 500) {
      const batch = s.fs.writeBatch(s.db)
      for (const d of snap.docs.slice(i, i + 500)) batch.delete(d.ref)
      await batch.commit()
    }
  }
}

export async function readSettings(s: Session): Promise<Record<string, unknown>> {
  return (await s.fs.getDoc(ref(s, 'meta', 'settings'))).data() ?? {}
}

export async function writeSettings(s: Session, values: Record<string, string>) {
  await s.fs.setDoc(ref(s, 'meta', 'settings'), values, { merge: true })
}
