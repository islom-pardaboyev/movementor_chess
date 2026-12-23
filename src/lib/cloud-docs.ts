import type * as Fs from 'firebase/firestore/lite'
import type { GameInfo, PositionEval } from '../analysis/types.ts'
import type { Prefs } from './types.ts'

export interface Session {
  fs: typeof Fs
  db: Fs.Firestore
  uid: string
}

const MAX_EVALS = 900_000

const ref = (s: Session, kind: 'games' | 'analyses' | 'meta', id: string) => s.fs.doc(s.db, 'users', s.uid, kind, id)

const clean = <T>(v: T) => JSON.parse(JSON.stringify(v)) as T

export async function writeGame(s: Session, game: GameInfo) {
  await s.fs.setDoc(ref(s, 'games', game.id), { game: clean(game), updatedAt: s.fs.serverTimestamp() }, { merge: true })
}

export async function readGame(s: Session, id: string): Promise<GameInfo | undefined> {
  return (await s.fs.getDoc(ref(s, 'games', id))).data()?.game as GameInfo | undefined
}

export async function writeAnalysis(
  s: Session,
  id: string,
  evals: PositionEval[],
  extra: { game?: GameInfo; prefs?: Prefs | null; imported?: boolean },
) {
  const json = JSON.stringify(evals)
  if (json.length > MAX_EVALS) return
  const batch = s.fs.writeBatch(s.db)
  batch.set(ref(s, 'analyses', id), { evals: json, updatedAt: s.fs.serverTimestamp() })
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
  await batch.commit()
}

export async function readAnalysis(s: Session, id: string) {
  const json = (await s.fs.getDoc(ref(s, 'analyses', id))).data()?.evals as string | undefined
  if (!json) return undefined
  const meta = (await s.fs.getDoc(ref(s, 'games', id))).data()
  const prefs = meta?.model && meta.depth ? ({ model: meta.model, depth: meta.depth } as Prefs) : null
  return { evals: JSON.parse(json) as PositionEval[], prefs }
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
