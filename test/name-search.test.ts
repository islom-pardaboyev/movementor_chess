import assert from 'node:assert/strict'
import { test } from 'node:test'
import { candidates } from '../src/features/name-search/candidates.ts'
import { toHit } from '../src/features/name-search/lookup.ts'

test('one word gives the exact name first, then common endings', () => {
  const made = candidates(' Alisher ')
  assert.equal(made[0], 'alisher')
  assert.ok(made.includes('alisher_uz'))
  assert.equal(new Set(made).size, made.length)
})

test('a first and last name are joined both ways', () => {
  const made = candidates('Ali Valiyev')
  assert.deepEqual(made.slice(0, 3), ['alivaliyev', 'ali_valiyev', 'ali-valiyev'])
  assert.ok(made.includes('valiyevali'))
})

test('nothing is asked for short or non-latin input', () => {
  assert.deepEqual(candidates('al'), [])
  assert.deepEqual(candidates('Алишер'), [])
  assert.deepEqual(candidates('a/b?c'), [])
})

test('every candidate is a legal Chess.com name', () => {
  for (const name of candidates('a'.repeat(24))) assert.match(name, /^[a-z0-9_-]{3,25}$/)
})

test('closed accounts are left out and the profile spelling is kept', () => {
  assert.equal(toHit({ username: 'gone', status: 'closed:fair_play_violations' }), null)
  assert.deepEqual(
    toHit({
      username: 'hikaru',
      url: 'https://www.chess.com/member/Hikaru',
      country: 'https://api.chess.com/pub/country/US',
    }),
    { username: 'Hikaru', name: undefined, country: 'US' },
  )
})
