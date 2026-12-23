import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parsePrefs } from '../src/features/preferences/rules.ts'

test('akkaunt sozlamalari: standart va buzilgan qiymatlar', () => {
  const standard = { avatar: '', auto: true, first: 'all' }
  for (const v of [null, '', 'x{', 'null', '{"avatar":"zz","first":"todo"}']) assert.deepEqual(parsePrefs(v), standard)
  assert.deepEqual(parsePrefs('{"avatar":"bk","auto":false,"first":"blitz"}'), {
    avatar: 'bk',
    auto: false,
    first: 'blitz',
  })
})
