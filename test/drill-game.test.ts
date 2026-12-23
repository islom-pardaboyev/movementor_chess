import assert from 'node:assert/strict'
import test from 'node:test'
import { replay, undoMoves } from '../src/features/drills/game.ts'

const setup = { fen: '4k3/8/4K3/8/8/8/4P3/8 w - - 0 1', goal: 'win' as const, moves: null }

test('holat yurishlardan hisoblanadi', () => {
  const r = replay(setup, ['e2e3', 'e8d8'])
  assert.deepEqual([r.user, r.status, r.game.history()], ['w', 'playing', ['e3', 'Kd8']])
})

test('maqsadsiz pozitsiya: faqat o`yin tugaganda `over`', () => {
  const free = { fen: '4k3/8/4K3/8/8/8/8/7R w - - 0 1', goal: null, moves: null }
  assert.equal(replay(free, []).status, 'playing')
  assert.equal(replay(free, ['h1h8']).status, 'over')
})

test('qaytarish o`z yurishi va javobni oladi', () => {
  assert.deepEqual(undoMoves(['a', 'b', 'c']), ['a', 'b'])
  assert.deepEqual(undoMoves(['a', 'b', 'c', 'd']), ['a', 'b'])
  assert.deepEqual(undoMoves([]), [])
})
