import { Chess } from 'chess.js'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { classify } from '../src/analysis/classify.ts'
import { isThreat } from '../src/analysis/tricky.ts'
import type { PositionEval } from '../src/analysis/types.ts'

const FORK = 'r3k3/8/8/3N4/8/8/8/4K3 w q - 0 1'

test('detects a fork, a mate threat and a quiet move', () => {
  assert.equal(isThreat(FORK, 'd5c7'), true)
  assert.equal(isThreat('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', 'g1f1'), true)
  assert.equal(isThreat(FORK, 'e1e2'), false)
})

test('a good, not best, threatening move is tricky only when the reply is hard to find', () => {
  const c = new Chess(FORK)
  c.move('Nc7+')
  const moves = c.history({ verbose: true })
  const before: PositionEval = { lines: [{ cp: 40, pv: ['e1e2'] }] }
  const after = (second: number): PositionEval => ({
    lines: [
      { cp: 22, pv: ['e8d7'] },
      { cp: second, pv: ['e8d8'] },
    ],
  })
  const quality = (second: number) => classify(moves, [FORK, c.fen()], [before, after(second)])[0]!.quality
  assert.equal(quality(400), 'tricky')
  assert.equal(quality(30), 'good')
})
