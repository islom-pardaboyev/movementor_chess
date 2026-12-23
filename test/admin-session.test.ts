import assert from 'node:assert/strict'
import test from 'node:test'
import { LOCK_MS, MAX_FAILS, attempt, createSession, safeEqual, validSession } from '../server/admin-session.ts'

const SECRET = 'x'.repeat(32)
const NOW = 1_000_000

test('sessiya: faqat o`sha akkaunt, muddati ichida va o`zgartirilmagan bo`lsa', () => {
  const token = createSession('u1', NOW + 100, SECRET)
  assert.equal(validSession(token, 'u1', NOW, SECRET), true)
  assert.equal(validSession(token, 'u2', NOW, SECRET), false)
  assert.equal(validSession(token, 'u1', NOW + 101, SECRET), false)
  assert.equal(validSession(token, 'u1', NOW, 'y'.repeat(32)), false)
  assert.equal(validSession(token.replace(String(NOW + 100), String(NOW + 999)), 'u1', NOW, SECRET), false)
  assert.equal(validSession(undefined, 'u1', NOW, SECRET), false)
})

test('solishtirish', () => {
  assert.equal(safeEqual('parol', 'parol'), true)
  assert.equal(safeEqual('parol', 'parol1'), false)
})

test('ko`p xato urinish vaqtincha bloklaydi', () => {
  let state = attempt(undefined, false, NOW)
  for (let i = 1; i < MAX_FAILS; i++) state = attempt(state.next, false, NOW)
  assert.equal(state.next.lockedUntil, NOW + LOCK_MS)
  assert.equal(attempt(state.next, true, NOW + 1).result, 'locked')
  assert.equal(attempt(state.next, true, NOW + LOCK_MS + 1).result, 'ok')
  assert.equal(attempt({ fails: 2, lockedUntil: 0 }, true, NOW).next.fails, 0)
})
