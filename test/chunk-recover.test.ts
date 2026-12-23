import assert from 'node:assert/strict'
import { test } from 'node:test'
import { recoverChunks } from '../src/lib/chunk-recover.ts'

function env(over: Partial<Parameters<typeof recoverChunks>[0]> = {}) {
  const log: string[] = []
  let last: number | null = null
  return {
    log,
    deps: {
      urls: ['https://x/assets/a.js', 'https://x/assets/a.js', 'https://x/api/site', 'https://x/assets/b.css'],
      online: true,
      now: 100_000,
      read: () => last,
      write: (v: number) => void (last = v),
      refetch: async (url: string) => void log.push(url),
      reload: () => void log.push('reload'),
      ...over,
    },
  }
}

test('asset files are fetched past the cache once each, then the page reloads', async () => {
  const { deps, log } = env()
  await recoverChunks(deps)
  assert.deepEqual(log, ['https://x/assets/a.js', 'https://x/assets/b.css', 'reload'])
})

test('a second failure within a minute does not loop', async () => {
  const { deps, log } = env()
  await recoverChunks(deps)
  log.length = 0
  await recoverChunks({ ...deps, now: deps.now + 30_000 })
  assert.deepEqual(log, [])
  await recoverChunks({ ...deps, now: deps.now + 61_000 })
  assert.equal(log.at(-1), 'reload')
})

test('offline does nothing', async () => {
  const { deps, log } = env({ online: false })
  await recoverChunks(deps)
  assert.deepEqual(log, [])
})

test('a file that still cannot be fetched does not block the reload', async () => {
  const { deps, log } = env({ refetch: () => Promise.reject(new Error('net')) })
  await recoverChunks(deps)
  assert.deepEqual(log, ['reload'])
})
