import assert from 'node:assert/strict'
import test from 'node:test'
import { positionProblems, readBoard, START_FEN, writeFen } from '../src/features/drills/editor.ts'

test('FEN o`qiladi va qayta yoziladi', () => {
  const b = readBoard(START_FEN)!
  assert.equal(b.size, 32)
  assert.equal(writeFen(b, 'b'), 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR b - - 0 1')
  assert.equal(readBoard('8/8/9/8/8/8/8/8 w'), null)
})

test('qonuniy bo`lmagan pozitsiya sabablari', () => {
  assert.deepEqual(positionProblems(START_FEN), [])
  assert.deepEqual(positionProblems('abc'), ['badFen'])
  assert.deepEqual(positionProblems('P3k3/8/8/8/8/8/8/8 w - - 0 1'), ['noWhiteKing', 'pawnRank'])
  assert.deepEqual(positionProblems('8/8/8/3kK3/8/8/8/8 w - - 0 1'), ['kingsTouch'])
  assert.deepEqual(positionProblems('4k3/8/8/8/8/8/8/K3R3 w - - 0 1'), ['check'])
  assert.deepEqual(positionProblems('4k2R/8/4K3/8/8/8/8/8 b - - 0 1'), ['over'])
})
