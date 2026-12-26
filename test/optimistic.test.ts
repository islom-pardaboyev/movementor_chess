import assert from 'node:assert/strict'
import { test } from 'node:test'
import { allowedChange, feedbackChange, patch, removal } from '../src/features/admin/optimistic.ts'
import { chunk } from '../src/lib/chunk.ts'
import { remember } from '../src/lib/remember.ts'
import type { FeedbackItem } from '../shared/feedback/types.ts'

const rows = [
  { id: 'a', hidden: false },
  { id: 'b', hidden: false },
  { id: 'c', hidden: false },
]
const ids = (list: { id: string }[]) => list.map((i) => i.id).join('')

test('removal: a failed delete puts only that row back in its place', () => {
  const first = removal(rows, 'a')
  const second = removal(rows, 'b')
  const both = second.apply(first.apply(rows))
  assert.equal(ids(both), 'c')
  assert.equal(ids(second.undo(both)), 'bc')
  assert.equal(ids(first.undo(second.undo(both))), 'abc')
})

test('patch: undo leaves a newer value alone', () => {
  const hide = patch(rows, 'a', 'hidden', true)
  const hidden = hide.apply(rows)
  assert.equal(hidden[0]!.hidden, true)
  assert.equal(hide.undo(hidden)[0]!.hidden, false)
  assert.equal(hide.undo(rows)[0]!.hidden, false)
})

test('feedback reply: shown at once, taken back on failure', () => {
  const list = [{ id: 'a', status: 'new', messages: [] }] as unknown as FeedbackItem[]
  const change = feedbackChange(list, { action: 'reply', id: 'a', text: 'hello' }, 5)
  const sent = change.apply(list)
  assert.equal(sent[0]!.messages.length, 1)
  assert.equal(sent[0]!.status, 'seen')
  assert.deepEqual(change.undo(sent), list)
})

test('allowed list: only valid changes are shown early', () => {
  const list = ['a@x.uz']
  assert.equal(allowedChange(list, { action: 'allow', email: 'nope' }, 'me@x.uz'), null)
  assert.equal(allowedChange(list, { action: 'allow', email: 'A@x.uz' }, 'me@x.uz'), null)
  assert.equal(allowedChange(list, { action: 'allow', email: 'me@x.uz' }, 'me@x.uz'), null)
  const add = allowedChange(list, { action: 'allow', email: 'b@x.uz' }, 'me@x.uz')!
  assert.deepEqual(add.apply(list), ['a@x.uz', 'b@x.uz'])
  assert.deepEqual(add.undo(add.apply(list)), list)
  const drop = allowedChange(list, { action: 'disallow', email: 'a@x.uz' }, 'me@x.uz')!
  assert.deepEqual(drop.undo(drop.apply(list)), list)
})

test('chunk splits into groups no larger than the limit', () => {
  assert.deepEqual(chunk([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]])
  assert.deepEqual(chunk([], 2), [])
})

test('remember: reuses a value until cleared, and never keeps a failure', async () => {
  let calls = 0
  const cache = remember(60_000, async (key) => {
    calls++
    if (key === 'bad') throw new Error('down')
    return calls
  })
  assert.equal(await cache.get('k'), 1)
  assert.equal(await cache.get('k'), 1)
  cache.clear()
  assert.equal(await cache.get('k'), 2)
  await assert.rejects(cache.get('bad'))
  await assert.rejects(cache.get('bad'))
  assert.equal(calls, 4)
})
