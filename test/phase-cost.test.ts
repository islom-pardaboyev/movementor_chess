import assert from 'node:assert/strict'
import { test } from 'node:test'
import { phaseCost, worstPhase } from '../src/features/train/phaseCost.ts'

test('phaseCost averages the win chance lost per phase', () => {
  const cost = phaseCost([
    { phase: 'opening', loss: 10 },
    { phase: 'middlegame', loss: 20 },
    { phase: 'middlegame', loss: 31 },
  ])
  assert.deepEqual(cost, {
    opening: { count: 1, drop: 10 },
    middlegame: { count: 2, drop: 26 },
    endgame: { count: 0, drop: 0 },
  })
  assert.equal(worstPhase(cost), 'middlegame')
})

test('worstPhase is null without mistakes', () => {
  assert.equal(worstPhase(phaseCost([])), null)
})
