import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readAnalyses, writeLibrary, type Session } from '../src/lib/cloud-docs.ts'
import { serial } from '../src/lib/serial.ts'
import type { GameInfo, PositionEval } from '../src/analysis/types.ts'

function fake(docs: Record<string, Record<string, unknown>> = {}) {
  const queries: { kind: string; ids: string[] }[] = []
  const commits: string[][] = []
  const fs = {
    collection: (...path: unknown[]) => path.at(-1) as string,
    doc: (...path: unknown[]) => path.slice(-2).join('/'),
    documentId: () => 'id',
    where: (_field: string, _op: string, ids: string[]) => ids,
    query: (kind: string, ids: string[]) => ({ kind, ids }),
    getDocs: async (q: { kind: string; ids: string[] }) => {
      queries.push(q)
      return {
        docs: q.ids.flatMap((id) => {
          const data = docs[`${q.kind}/${id}`]
          return data ? [{ id, data: () => data }] : []
        }),
      }
    },
    serverTimestamp: () => 0,
    writeBatch: () => {
      const paths: string[] = []
      return { set: (path: string) => paths.push(path), commit: async () => void commits.push(paths) }
    },
  }
  return { session: { fs, db: {}, uid: 'u' } as unknown as Session, queries, commits }
}

test('readAnalyses: asks in groups, not once per game', async () => {
  const ids = Array.from({ length: 25 }, (_, i) => `g${i}`)
  const { session, queries } = fake({
    'analyses/g0': { evals: '[1]' },
    'analyses/g24': { evals: '[2]' },
    'games/g0': { model: 'lite', depth: 14 },
  })
  const found = await readAnalyses(session, ids)
  assert.equal(queries.filter((q) => q.kind === 'analyses').length, 3)
  assert.deepEqual(
    queries.filter((q) => q.kind === 'games').map((q) => q.ids),
    [['g0', 'g24']],
  )
  assert.deepEqual(found.get('g0')?.prefs, { model: 'lite', depth: 14 })
  assert.equal(found.get('g24')?.prefs, null)
  assert.equal(found.size, 2)
})

test('writeLibrary: splits large uploads, keeps the last batch, skips oversized analyses', async () => {
  const { session, commits } = fake()
  const entry = (id: string, size: number) => ({
    game: { id, pgn: '1. e4' } as GameInfo,
    evals: ['x'.repeat(size)] as unknown as PositionEval[],
    prefs: null,
  })
  await writeLibrary(session, [
    ...['a', 'b', 'c', 'd', 'e'].map((id) => entry(id, 800_000)),
    entry('huge', 950_000),
    { game: { id: 'plain', pgn: '1. d4' } as GameInfo, evals: undefined, prefs: null },
  ])
  assert.equal(commits.length, 2)
  assert.equal(commits.flat().length, 11)
  assert.ok(!commits.flat().some((path) => path.endsWith('/huge')))
  assert.ok(commits[1]!.includes('games/plain'))
})

test('serial: one request at a time, and a failure does not stop the next', async () => {
  const queue = serial()
  const log: string[] = []
  const task = (name: string, ms: number) => async () => {
    log.push(`start ${name}`)
    await new Promise((r) => setTimeout(r, ms))
    log.push(`end ${name}`)
    if (name === 'a') throw new Error('down')
  }
  const first = queue(task('a', 10))
  const second = queue(task('b', 0))
  await assert.rejects(first)
  await second
  assert.deepEqual(log, ['start a', 'end a', 'start b', 'end b'])
})
