import assert from 'node:assert/strict'
import { test } from 'node:test'
import { holidayFor } from '../src/features/holiday/rule.ts'

test('the tree counts down through December', () => {
  assert.deepEqual(holidayFor(new Date(2026, 11, 1)), { kind: 'soon', id: '2027:soon' })
  assert.deepEqual(holidayFor(new Date(2026, 11, 31)), { kind: 'soon', id: '2027:soon' })
})

test('the first week of January greets the new year', () => {
  assert.deepEqual(holidayFor(new Date(2027, 0, 1)), { kind: 'here', id: '2027:here' })
  assert.deepEqual(holidayFor(new Date(2027, 0, 15)), { kind: 'here', id: '2027:here' })
})

test('the rest of the year has no tree', () => {
  assert.equal(holidayFor(new Date(2027, 0, 16)), null)
  assert.equal(holidayFor(new Date(2026, 10, 30)), null)
})
