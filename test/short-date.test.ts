import assert from 'node:assert/strict'
import test from 'node:test'
import { shortDate } from '../src/lib/dates.ts'

const at = new Date(2026, 11, 25, 16, 0).getTime()
const now = new Date(2026, 11, 26).getTime()

test('özbekça sana brauzer tiliga boğliq emas', () => {
  assert.equal(shortDate(at, 'uz', now), '25-dek')
  assert.equal(shortDate(new Date(2025, 0, 3).getTime(), 'uz', now), '3-yan 2025')
})

test('boşqa tillar Intl körinişida', () => {
  assert.equal(shortDate(at, 'en', now), new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short' }).format(at))
  assert.match(shortDate(at, 'ru', now), /^25 дек/)
})
