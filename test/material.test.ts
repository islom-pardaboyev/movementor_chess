import assert from 'node:assert/strict'
import test from 'node:test'
import { Chess } from 'chess.js'
import { material } from '../src/lib/material.ts'

test('material: start is equal, capture gives +1, black wins two pawns', () => {
  const c = new Chess()
  assert.equal(material(c.fen()).diff, 0)
  for (const m of ['e4', 'd5', 'exd5']) c.move(m)
  const m1 = material(c.fen())
  assert.equal(m1.diff, 1)
  assert.deepEqual(m1.byWhite, ['p'])
  for (const m of ['Qxd5', 'Nc3', 'Qxd2+']) c.move(m)
  const m2 = material(c.fen())
  assert.equal(m2.diff, -1)
  assert.deepEqual(m2.byBlack, ['p', 'p'])
})
