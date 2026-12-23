import { test } from 'node:test'
import assert from 'node:assert/strict'
import { authGate } from '../src/lib/auth-gate.ts'

function setup() {
  let current: string | null = null
  let notify: (u: string | null) => void = () => {}
  const gate = authGate<string>(
    (cb) => {
      notify = cb
      return () => {}
    },
    () => current,
  )
  const seen: (string | null)[] = []
  gate.watch((u) => seen.push(u))
  const set = (u: string | null) => notify((current = u))
  return { gate, seen, set }
}

test('rad etilgan yangi hisob ilovaga umuman ko‘rinmaydi', async () => {
  const { gate, seen, set } = setup()
  await assert.rejects(
    gate.hold(async () => {
      set('new-user')
      set(null)
      throw new Error('consent')
    }),
  )
  assert.deepEqual(seen, [null])
})

test('mavjud hisob tekshiruvdan keyin ko‘rinadi', async () => {
  const { gate, seen, set } = setup()
  await gate.hold(async () => {
    set('old-user')
    assert.deepEqual(seen, [])
  })
  assert.deepEqual(seen, ['old-user'])
  set(null)
  assert.deepEqual(seen, ['old-user', null])
})
