import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Chess } from 'chess.js'
import { offerOf, sacrificeOf } from '../src/analysis/sacrifice.ts'

const FEN = 'r3k2r/ppp2ppp/1bn2n2/1Q6/4pP1P/N1P3P1/PP2N1b1/R1BK3R w kq - 0 15'

test('berilgan dona eng arzon uruvchi bilan olinadi', () => {
  const offer = offerOf(FEN, 'h1g1')
  assert.equal(offer?.piece, 'r')
  assert.equal(offer?.accept, 'b6g1')
  assert.equal(offerOf(new Chess().fen(), 'e2e4'), null)
})

test('qurbonlik olinsa javob zarbasi: ayri va baho', () => {
  const s = sacrificeOf(FEN, 'h1g1', { cp: 238, pv: ['b5b7', 'e8g8', 'e2g1', 'e4e3', 'd1e1'] })
  assert.ok(s)
  assert.equal(s.accept, 'Bxg1')
  assert.equal(s.reply, 'Qxb7')
  assert.deepEqual(s.threats, [{ k: 'attacks', p: 'b' }])
  assert.ok(s.tactic.some((f) => f.k === 'fork' && f.a === 'r' && f.b === 'n'))
  assert.equal(s.outcome, 'position')
  assert.equal(s.eval, '+2.4')
  assert.deepEqual(s.line, ['b6g1', 'b5b7', 'e8g8', 'e2g1', 'e4e3'])
  assert.ok(s.arrows.some((a) => a.tone === 'danger' && a.from === 'b6' && a.to === 'g1'))
  assert.ok(s.arrows.some((a) => a.tone === 'threat' && a.from === 'b5' && a.to === 'b7'))
})

test('olgandan keyin mat bolsa mat aytiladi, foydasiz qurbonlik tushuntirilmaydi', () => {
  const mate = sacrificeOf(FEN, 'h1g1', { mate: 3, pv: ['b5b7'] })
  assert.equal(mate?.outcome, 'mate')
  assert.equal(mate?.mate, 3)
  assert.equal(sacrificeOf(FEN, 'h1g1', { cp: -400, pv: ['b5b7'] }), null)
  assert.equal(sacrificeOf(FEN, 'h1g1', undefined), null)
})

test('faqat shoh ola oladigan qurbonlik ham tushuntiriladi', () => {
  assert.equal(offerOf('6k1/6pp/8/7Q/8/3R4/8/6K1 w - - 0 1', 'h5h7')?.accept, 'g8h7')
})

test('qora qurbonligida baho va mat ishorasi teskari', () => {
  const fen = '6k1/8/3r4/8/7q/8/6PP/6K1 b - - 0 1'
  const mate = sacrificeOf(fen, 'h4h2', { mate: -2, pv: ['d6h6'] })
  assert.equal(mate?.outcome, 'mate')
  assert.equal(mate?.mate, 2)
  assert.equal(mate?.accept, 'Kxh2')
  assert.equal(mate?.reply, 'Rh6+')
  assert.equal(sacrificeOf(fen, 'h4h2', { cp: 400, pv: ['d6h6'] }), null)
})
