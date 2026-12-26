import assert from 'node:assert/strict'
import test from 'node:test'
import { Chess } from 'chess.js'
import { BEST_SQUARES, GAME } from '../src/features/landing/game.ts'
import { ANSWER, DRILL_PLY, LEGAL } from '../src/features/landing/puzzle.ts'

const after = (plies: number) => {
  const c = new Chess()
  for (const [san, from, to] of GAME.slice(0, plies)) {
    const m = c.move(san)
    assert.deepEqual([m.from, m.to], [from, to], san)
  }
  return c
}

test('namuna partiya qonuniy va mot bilan tugaydi', () => {
  assert.ok(after(GAME.length).isCheckmate())
})

test('mashqdagi yurishlar chess.js bilan bir xil', () => {
  DRILL_PLY.forEach((ply, step) => {
    const c = after(ply)
    const real: Record<string, Set<string>> = {}
    for (const m of c.moves({ verbose: true })) (real[m.from] ??= new Set()).add(m.to)
    const ours = Object.entries(LEGAL[step]!).map(([from, to]) => [from, new Set(to)])
    assert.deepEqual(Object.fromEntries(ours), real)
    assert.ok(c.moves({ verbose: true }).some((m) => m.from === ANSWER[step]![0] && m.to === ANSWER[step]![1]))
  })
})

test('eng yaxşi yuriş kataklari SAN bilan mos', () => {
  const c = new Chess()
  GAME.forEach(([san, , , , , best], i) => {
    const m = new Chess(c.fen()).move(best)
    assert.equal(BEST_SQUARES[i], m.from + m.to, best)
    c.move(san)
  })
})
