import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isFinishedMonth } from '../src/lib/chesscom.ts'

test('only months that ended more than a day ago are kept', () => {
  const url = 'https://api.chess.com/pub/player/x/games/2026/11'
  assert.equal(isFinishedMonth(url, Date.UTC(2026, 10, 30)), false)
  assert.equal(isFinishedMonth(url, Date.UTC(2026, 11, 1, 12)), false)
  assert.equal(isFinishedMonth(url, Date.UTC(2026, 11, 3)), true)
  assert.equal(isFinishedMonth('https://api.chess.com/pub/player/x', Date.UTC(2030, 0)), false)
})
