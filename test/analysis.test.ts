import assert from 'node:assert/strict'
import test from 'node:test'
import { Chess } from 'chess.js'
import { accuracy } from '../src/analysis/accuracy.ts'
import { classify, qualityOf, summarize } from '../src/analysis/classify.ts'
import type { PositionEval } from '../src/analysis/types.ts'
import { formatEval, lineWin, winPct } from '../src/analysis/winpct.ts'
import { readPrefs } from '../src/lib/settings.ts'

test('winPct: 0 cp is 50%, symmetric, bounded', () => {
  assert.equal(winPct(0), 50)
  assert.ok(Math.abs(winPct(300) + winPct(-300) - 100) < 1e-9)
  assert.ok(winPct(1000) > 95 && winPct(1000) < 100)
  assert.ok(winPct(100) > 59 && winPct(100) < 60)
})
test('lineWin handles mate and missing', () => {
  assert.equal(lineWin({ mate: 3, pv: [] }), 100)
  assert.equal(lineWin({ mate: -2, pv: [] }), 0)
  assert.equal(lineWin(undefined), 50)
})
test('formatEval', () => {
  assert.equal(formatEval({ cp: 40, pv: [] }), '+0.4')
  assert.equal(formatEval({ cp: -120, pv: [] }), '-1.2')
  assert.equal(formatEval({ mate: 3, pv: [] }), 'M3')
  assert.equal(formatEval({ mate: -2, pv: [] }), '-M2')
})
test('accuracy: no loss ~100, falls with loss, clamped', () => {
  assert.equal(accuracy([]), null)
  assert.ok(accuracy([0, 0, 0])! > 99.99)
  assert.ok(accuracy([10, 10])! < accuracy([2, 2])!)
  assert.ok(accuracy([90, 90])! >= 0)
})
test('qualityOf thresholds', () => {
  assert.equal(qualityOf(0, true), 'best')
  assert.equal(qualityOf(1.9, false), 'excellent')
  assert.equal(qualityOf(2, false), 'good')
  assert.equal(qualityOf(5, false), 'inaccuracy')
  assert.equal(qualityOf(10, false), 'mistake')
  assert.equal(qualityOf(20, false), 'blunder')
  assert.equal(qualityOf(55, false), 'blunder')
})
test('classify + summarize on a tiny game', () => {
  const c = new Chess()
  const fens = [c.fen()]
  for (const san of ['e4', 'e5', 'Ba6', 'Nxa6']) {
    c.move(san)
    fens.push(c.fen())
  }
  const moves = c.history({ verbose: true })
  const ev = (cp: number, best: string): PositionEval => ({ lines: [{ cp, pv: [best] }] })
  const evals = [ev(30, 'e2e4'), ev(30, 'e7e5'), ev(30, 'g1f3'), ev(-100, 'b8c6'), ev(-80, 'g1f3')]
  const rows = classify(moves, fens, evals)
  assert.equal(rows.length, 4)
  assert.equal(rows[0]!.quality, 'book')
  assert.equal(rows[2]!.color, 'w')
  assert.ok(rows[2]!.loss > 5 && rows[2]!.loss < 20)
  assert.equal(rows[2]!.quality, 'mistake')
  const s = summarize(rows)
  assert.equal(s.counts.w.book, 1)
  assert.equal(s.counts.w.mistake, 1)
  assert.ok(s.accuracy.w! < s.accuracy.b!)
})

test('engine tanlagan yurishda yo`qotish nol', () => {
  const c = new Chess('r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3')
  const fen = c.fen()
  c.move('h4')
  const evals: PositionEval[] = [{ lines: [{ cp: 50, pv: ['h2h4'] }] }, { lines: [{ cp: -200, pv: ['g8f6'] }] }]
  assert.equal(classify(c.history({ verbose: true }), [fen, c.fen()], evals)[0]!.loss, 0)
})

test('eski saqlangan standart chuqurlik yangisiga ko`chadi, tanlangani qoladi', () => {
  assert.deepEqual(readPrefs(null), { model: 'lite', depth: 14 })
  assert.deepEqual(readPrefs('{"model":"lite","depth":12}'), { model: 'lite', depth: 14 })
  assert.deepEqual(readPrefs('{"model":"lite","depth":12,"v":2}'), { model: 'lite', depth: 12 })
  assert.deepEqual(readPrefs('{"model":"lite","depth":10}'), { model: 'lite', depth: 10 })
  assert.deepEqual(readPrefs('buzuq'), { model: 'lite', depth: 14 })
})
