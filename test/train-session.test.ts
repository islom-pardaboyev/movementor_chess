import assert from 'node:assert/strict'
import test from 'node:test'
import { moveNo, record, retryIds, tally, winSwing } from '../src/features/train/session.ts'
import type { Puzzle } from '../src/features/train/types.ts'

const p = (id: string) => ({ id }) as Puzzle
const queue = ['a', 'b', 'c', 'd'].map(p)

test('natijalar sanaladi va qayta ishlanadigan mashqlar tanlanadi', () => {
  let r = record(new Map(), 'a', 'solved')
  r = record(r, 'b', 'revealed')
  r = record(r, 'c', 'skipped')
  assert.deepEqual(tally(queue, r), { solved: 1, revealed: 1, skipped: 1 })
  assert.deepEqual([...retryIds(queue, r)].sort(), ['b', 'c'])
})

test("yechilgan mashq keyin pasaytirilmaydi, o'tkazilgani yechilsa yangilanadi", () => {
  const r = record(new Map([['a', 'solved' as const]]), 'a', 'skipped')
  assert.equal(r.get('a'), 'solved')
  assert.equal(record(new Map([['b', 'skipped' as const]]), 'b', 'solved').get('b'), 'solved')
})

test("g'alaba foizi 0..100 ichida, yurish raqami", () => {
  assert.deepEqual(winSwing({ topWin: 78.4, loss: 90 }), [78, 0])
  assert.deepEqual(winSwing({ topWin: 60, loss: 12.6 }), [60, 47])
  assert.equal(moveNo(23), 12)
  assert.equal(moveNo(24), 12)
})
