import assert from 'node:assert/strict'
import test from 'node:test'
import { phaseAccuracy, phaseOf, pieceMaterial } from '../src/analysis/phases.ts'
import type { MoveRow } from '../src/analysis/types.ts'

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
const ENDING = '8/5pk1/6p1/8/3R4/6P1/5PK1/8 w - - 0 40'
const QUEENLESS_MIDDLE = 'r1b2rk1/pp3ppp/2n1pn2/8/3P4/2N1BN2/PP3PPP/R4RK1 w - - 0 15'

test('pieceMaterial: piyoda va shohsiz yig`indi', () => {
  assert.equal(pieceMaterial(START), 62)
  assert.equal(pieceMaterial(ENDING), 5)
})

test('phaseOf: ochilish, o`rta o`yin, endshpil', () => {
  assert.equal(phaseOf(1, START), 'opening')
  assert.equal(phaseOf(21, START), 'middlegame')
  assert.equal(phaseOf(30, QUEENLESS_MIDDLE), 'middlegame')
  assert.equal(phaseOf(21, ENDING), 'endgame')
  assert.equal(phaseOf(10, ENDING), 'opening')
})

test('phaseAccuracy: davrlarga ajratadi, yurish yo`q davr null', () => {
  const row = (ply: number, loss: number): MoveRow => ({
    ply,
    color: ply % 2 ? 'w' : 'b',
    san: 'x',
    uci: 'a1a2',
    quality: 'best',
    loss,
  })
  const fens = Array.from({ length: 22 }, (_, i) => (i < 20 ? START : ENDING))
  const rows = [row(1, 0), row(2, 0), row(21, 30), row(22, 0)]
  const a = phaseAccuracy(rows, fens)
  assert.ok(a.w.opening! > 99)
  assert.ok(a.w.endgame! < 50)
  assert.ok(a.b.endgame! > 99)
  assert.equal(a.w.middlegame, null)
  assert.equal(a.b.middlegame, null)
})
