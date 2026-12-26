import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  ACTIONS,
  actionFor,
  assignKey,
  BLOCKED_CODES,
  DEFAULT_KEYS,
  isShortcut,
  keyLabel,
  moveIndex,
  parseKeys,
} from '../src/features/keyboard/rules.ts'

const press = { code: 'Digit1', altKey: true, ctrlKey: false, metaKey: false, shiftKey: false, repeat: false }

test('default keys are unique and none belongs to the browser', () => {
  const codes = Object.values(DEFAULT_KEYS)
  assert.equal(new Set(codes).size, ACTIONS.length)
  for (const code of codes) assert.ok(!BLOCKED_CODES.includes(code), code)
})

test('broken, blocked or repeated saved keys fall back to the defaults', () => {
  for (const v of [null, 'x', 5, { home: 'KeyF' }, { home: 'F1' }, { home: 'Digit2' }])
    assert.deepEqual(parseKeys(v), DEFAULT_KEYS)
  assert.equal(parseKeys({ home: 'KeyH' }).home, 'KeyH')
})

test('a taken key swaps the two actions', () => {
  const result = assignKey(DEFAULT_KEYS, 'train', 'Digit1')
  assert.ok(result.ok)
  assert.equal(result.swapped, 'home')
  assert.equal(result.keys.train, 'Digit1')
  assert.equal(result.keys.home, 'Digit3')
  assert.deepEqual(parseKeys(result.keys), result.keys)
})

test('browser keys and non letters are refused', () => {
  assert.deepEqual(assignKey(DEFAULT_KEYS, 'home', 'KeyF'), { ok: false, reason: 'browser' })
  assert.deepEqual(assignKey(DEFAULT_KEYS, 'home', 'Comma'), { ok: false, reason: 'invalid' })
})

test('only plain Alt counts as a shortcut', () => {
  assert.ok(isShortcut(press))
  for (const extra of ['ctrlKey', 'metaKey', 'shiftKey', 'repeat'] as const)
    assert.ok(!isShortcut({ ...press, [extra]: true }), extra)
  assert.equal(actionFor(DEFAULT_KEYS, 'KeyK'), 'mode')
  assert.equal(keyLabel('Digit3'), '3')
  assert.equal(keyLabel('KeyW'), 'W')
})

test('arrows wrap around and Home/End go to the edges', () => {
  assert.equal(moveIndex(0, 4, 'ArrowUp'), 3)
  assert.equal(moveIndex(3, 4, 'ArrowDown'), 0)
  assert.equal(moveIndex(-1, 4, 'ArrowDown'), 0)
  assert.equal(moveIndex(2, 4, 'Home'), 0)
  assert.equal(moveIndex(2, 4, 'End'), 3)
})
