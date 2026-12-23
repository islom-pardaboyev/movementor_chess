import assert from 'node:assert/strict'
import test from 'node:test'
import { parseIds, unionIds } from '../src/lib/id-set.ts'

test('parseIds: buzuq yoki boshqa tur qiymat bo`sh to`plam', () => {
  assert.deepEqual(parseIds(null), [])
  assert.deepEqual(parseIds('not json'), [])
  assert.deepEqual(parseIds('{"a":1}'), [])
  assert.deepEqual(parseIds('["a",1,"b"]'), ['a', 'b'])
})

test('unionIds: ikki qurilma yechganlari birlashadi, takrorsiz', () => {
  assert.deepEqual(JSON.parse(unionIds('["a","b"]', '["b","c"]')), ['a', 'b', 'c'])
  assert.equal(unionIds(null, null), '[]')
  assert.equal(unionIds('["a"]', null), '["a"]')
})
