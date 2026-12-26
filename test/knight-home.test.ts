import assert from 'node:assert/strict'
import test from 'node:test'
import { HOME, isHome, jumps, SHORTEST, START, squareName } from '../src/features/site/knight.ts'

test('taxtadan taşqaridagi ot faqat taxta içiga sakraydi', () => {
  assert.deepEqual(jumps(START).map(squareName).sort(), ['g5', 'g7', 'h4', 'h8'])
})

test('uy kataki f4', () => {
  assert.equal(squareName(HOME), 'f4')
  assert.ok(isHome(HOME))
  assert.ok(!isHome(START))
})

test('eng qisqa yöl SHORTEST yurişga teng', () => {
  let front = [START]
  let steps = 0
  while (!front.some(isHome)) {
    front = front.flatMap(jumps)
    steps++
    assert.ok(steps < 8)
  }
  assert.equal(steps, SHORTEST)
})
