import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Chess } from 'chess.js'
import { insight, owedBy, suggestions } from '../src/analysis/insight.ts'
import { lineTactics, swing, targetsFrom, VALUE } from '../src/analysis/motifs.ts'
import type { MoveRow, Quality } from '../src/analysis/types.ts'

const row = (uci: string, quality: Quality, color: 'w' | 'b' = 'w', ply = 11): MoveRow => ({
  ply,
  color,
  san: '',
  uci,
  quality,
  loss: 0,
})
const play = (...sans: string[]) => {
  const c = new Chess()
  for (const s of sans) c.move(s)
  return c.fen()
}
const AFTER_C6 = play('e4', 'e5', 'Nc3', 'Bc5', 'Nd5', 'Qh4', 'c3', 'c6')

test('ayri, boğlaş va material hisobi', () => {
  const c = new Chess('r3k3/2N5/8/8/8/8/8/4K3 b - - 0 1')
  assert.deepEqual(
    targetsFrom(c, 'c7', 'w')
      .map((t) => t.piece)
      .sort(),
    ['k', 'r'],
  )
  const pin = new Chess('4k3/8/2n5/1B6/8/8/8/4K3 b - - 0 1')
  assert.equal(lineTactics(pin, 'b5')[0]?.kind, 'pin')
  const s = swing('r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1', ['d5c7', 'e8d7', 'c7a8'], 'w')
  assert.equal(s.gain, 5)
  assert.equal(s.taken[0], 'r')
})

test('xato yuriş: ayri bilan ruh yutilişiga yol va otkazilgan imkoniyat', () => {
  const r = insight(
    AFTER_C6,
    row('g2g3', 'blunder'),
    { lines: [{ cp: 620, pv: ['d5c7', 'e8d8', 'c7a8', 'h4e4', 'f1e2'] }] },
    { lines: [{ cp: -800, pv: ['h4e4', 'd5e3', 'e4h1', 'f2f3'] }] },
  )
  const allows = r.facts.find((f) => f.k === 'allowsWin')
  assert.deepEqual(allows, { k: 'allowsWin', p: 'r', via: 'fork' })
  assert.ok(r.facts.some((f) => f.k === 'missedWin' && f.p === 'r' && f.via === 'fork'))
  assert.ok(r.arrows.some((a) => a.tone === 'danger' && a.from === 'h4' && a.to === 'e4'))
  assert.ok(r.arrows.some((a) => a.tone === 'danger' && a.to === 'h1'))
  assert.ok(r.arrows.some((a) => a.tone === 'best' && a.from === 'd5' && a.to === 'c7'))
})

test('yaxşi yuriş: tahdid strelkasi, mat va takliflar', () => {
  const good = insight(play('e4', 'e5'), row('g1f3', 'best', 'w', 3), undefined, undefined)
  assert.ok(good.facts.some((f) => f.k === 'develops'))
  const mate = insight(play('f3', 'e5', 'g4'), row('d8h4', 'best', 'b', 4), undefined, undefined)
  assert.deepEqual(mate.facts, [{ k: 'mate' }])
  const list = suggestions(play(), {
    lines: [
      { cp: 20, pv: ['e2e4'] },
      { cp: 10, pv: ['d2d4'] },
    ],
  })
  assert.deepEqual(
    list.map((s) => s.san),
    ['e4', 'd4'],
  )
})

const facts = (fen: string, uci: string, pv: string[], color: 'w' | 'b', prev?: 'p' | 'n' | 'q', q: Quality = 'best') =>
  insight(fen, row(uci, q, color), undefined, { lines: [{ cp: 0, pv }] }, prev ? VALUE[prev] : 0).facts.map((f) => f.k)

test('qaytarib uriş yutuq emas, urişda uzilgan variant ham', () => {
  assert.ok(!facts(play('e4', 'd5', 'exd5'), 'd8d5', ['b1c3', 'd5a5'], 'b', 'p').includes('wins'))
  assert.equal(swing('3qk3/8/8/3r4/8/8/8/3RK3 w - - 0 1', ['d1d5'], 'w').gain, 0)
})

test('farzin almaşib ot yutilsa "farzin yutildi" deyilmaydi', () => {
  const r = insight('3qk3/8/8/7n/8/8/8/3QK2R w - - 0 1', row('d1d8', 'best'), undefined, {
    lines: [{ cp: 500, pv: ['e8d8', 'h1h5', 'd8e7'] }],
  })
  const win = r.facts.find((f) => f.k === 'wins')
  assert.equal(win && 'p' in win && win.p, 'n')
})

test('majburiy şoh yurişi qurbonlik deyilmaydi', () => {
  const fen = '4k3/8/8/8/8/2n5/8/1R2K3 w - - 0 1'
  assert.ok(!facts(fen, 'e1d2', ['c3b1', 'd2c1', 'e8d7'], 'w').includes('sacrifice'))
})

test('tugagan almaşiş qarz emas, tugamagani qarz', () => {
  const x = (...c: (null | 'p' | 'n' | 'b' | 'q')[]) => owedBy(c.map((p) => (p ? { captured: p } : {})))
  assert.equal(x('q', 'q'), 0)
  assert.equal(x(null, 'q', 'q'), 0)
  assert.equal(x('b', 'n', 'p'), 0 + 1 - 3 + 3)
  assert.equal(x('n', 'b', 'n', 'b'), 0)
  assert.equal(x(null, 'n'), 3)
  assert.equal(x('n', null), 0)
})

test('debyut yurishida strelka chizilmaydi', () => {
  const r = insight(play('e4', 'e5'), row('g1f3', 'book', 'w', 3), undefined, undefined)
  assert.deepEqual(r.arrows, [])
})
