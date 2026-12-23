import { Chess } from 'chess.js'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isBookMove, openingName } from '../src/analysis/book.ts'
import { classify } from '../src/analysis/classify.ts'
import type { PositionEval } from '../src/analysis/types.ts'

function play(sans: string) {
  const c = new Chess()
  const fens = [c.fen()]
  for (const san of sans.split(' ')) {
    c.move(san)
    fens.push(c.fen())
  }
  return { fens, moves: c.history({ verbose: true }) }
}

test('names the deepest known opening', () => {
  assert.match(openingName(play('e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6').fens)!, /Sicilian.*Najdorf/)
  assert.equal(openingName(play('e4').fens.slice(0, 1)), null)
})

test('book moves are not mistakes even if the engine dislikes them', () => {
  const { fens, moves } = play('e4 c5')
  const ev = (cp: number): PositionEval => ({ lines: [{ cp, pv: ['a2a3'] }] })
  const rows = classify(moves, fens, [ev(40), ev(-40), ev(60)])
  assert.deepEqual(
    rows.map((r) => [r.quality, r.loss]),
    [
      ['book', 0],
      ['book', 0],
    ],
  )
})

test('moves outside theory are not book', () => {
  const { fens } = play('a4 h5 Ra3 Rh6 Rh3 Ra6')
  assert.equal(isBookMove(fens[5]!, fens[6]!, 5), false)
})

test('a transposition stays in book', () => {
  const { fens } = play('Nf3 d5 d4')
  assert.equal(isBookMove(fens[2]!, fens[3]!, 2), true)
})
