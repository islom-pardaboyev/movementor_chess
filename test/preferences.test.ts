import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DEFAULT_KEYS } from '../src/features/keyboard/rules.ts'
import { AVATARS, LEGACY_AVATARS, parsePrefs } from '../src/features/preferences/rules.ts'

test('akkaunt sozlamalari: standart va buzilgan qiymatlar', () => {
  const keyboard = { keys: DEFAULT_KEYS, shortcuts: true, holdHints: true, keysButton: true, pageKeys: true }
  const standard = { avatar: '', auto: true, first: 'all', ...keyboard }
  for (const v of [null, '', 'x{', 'null', '{"avatar":"zz","first":"todo"}']) assert.deepEqual(parsePrefs(v), standard)
  assert.deepEqual(parsePrefs('{"avatar":"bk","auto":false,"first":"blitz"}'), {
    avatar: 'bk',
    auto: false,
    first: 'blitz',
    ...keyboard,
  })
})

test('avatarlar: yangilari ham, eskilari ham saqlanadi', () => {
  assert.equal(AVATARS.length, 13)
  assert.equal(LEGACY_AVATARS.length, 6)
  for (const avatar of [...AVATARS, ...LEGACY_AVATARS])
    assert.equal(parsePrefs(JSON.stringify({ avatar })).avatar, avatar)
})
