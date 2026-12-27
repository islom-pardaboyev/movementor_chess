import assert from 'node:assert/strict'
import test from 'node:test'
import { Chess } from 'chess.js'
import type { GameInfo, PositionEval } from '../src/analysis/types.ts'
import { buildPuzzles, isAcceptable, isCorrect, pickPuzzles, startFrom } from '../src/features/train/puzzles.ts'

const c = new Chess()
for (const san of ['e4', 'e5', 'Ba6', 'Nxa6']) c.move(san)
const game = (me?: string): GameInfo => ({
  id: 'g1',
  pgn: c.pgn(),
  white: 'Ali',
  black: 'Vali',
  result: '0-1',
  opening: '',
  timeClass: 'rapid',
  date: 0,
  me,
})
const ev = (cp: number, best: string, alt?: [number, string]): PositionEval => ({
  lines: [{ cp, pv: [best] }, ...(alt ? [{ cp: alt[0], pv: [alt[1]] }] : [])],
})
const evals = [ev(30, 'e2e4'), ev(30, 'e7e5'), ev(30, 'g1f3', [28, 'b1c3']), ev(-100, 'b8c6'), ev(-80, 'g1f3')]

test('xato yurishdan mashq: pozitsiya, yechim va teng ikkinchi variant', () => {
  const [p, ...rest] = buildPuzzles(game('Ali'), evals)
  assert.equal(rest.length, 0)
  assert.equal(p!.ply, 3)
  assert.equal(p!.color, 'w')
  assert.equal(p!.best, 'g1f3')
  assert.equal(p!.played, 'f1a6')
  assert.equal(p!.opponent, 'Vali')
  assert.deepEqual(p!.last, ['e7', 'e5'])
  assert.equal(p!.fen.split(' ')[1], 'w')
  assert.ok(isCorrect(p!, 'g1f3'))
  assert.ok(isCorrect(p!, 'b1c3'))
  assert.ok(!isCorrect(p!, 'f1a6'))
})

test('foydalanuvchi aniqlanmasa yoki xatosi qora tomonda bo`lsa mashq yo`q', () => {
  assert.deepEqual(buildPuzzles(game(), evals), [])
  assert.deepEqual(buildPuzzles(game('Vali'), evals), [])
})

test('uch xil yurish deyarli teng bo`lsa mashq tuzilmaydi', () => {
  const lines = (third: number) => [
    ...evals.slice(0, 2),
    {
      lines: [
        { cp: 30, pv: ['g1f3'] },
        { cp: 28, pv: ['b1c3'] },
        { cp: third, pv: ['d2d4'] },
      ],
    },
    ...evals.slice(3),
  ]
  assert.equal(buildPuzzles(game('Ali'), lines(25)).length, 0)
  assert.equal(buildPuzzles(game('Ali'), lines(-60)).length, 1)
})

test('pickPuzzles: yechilganlar tushadi, qimmatrog`i birinchi', () => {
  const base = buildPuzzles(game('Ali'), evals)[0]!
  const a = { ...base, id: 'a', loss: 10 }
  const b = { ...base, id: 'b', loss: 30 }
  const d = { ...base, id: 'd', loss: 20 }
  assert.deepEqual(
    pickPuzzles([a, b, d], new Set(['d'])).map((x) => x.id),
    ['b', 'a'],
  )
  assert.equal(pickPuzzles([a, b, d], new Set(), 2).length, 2)
})

test('Stockfish tekshiruvi: eng yaxshidan 2% dan kam yomon yurish to`g`ri', () => {
  const white = { topWin: 60, color: 'w' as const }
  assert.equal(isAcceptable(white, { lines: [{ cp: 150, pv: [] }] }), true)
  assert.equal(isAcceptable(white, { lines: [{ cp: 30, pv: [] }] }), false)
  assert.equal(isAcceptable(white, null), false)
  const black = { topWin: 60, color: 'b' as const }
  assert.equal(isAcceptable(black, { lines: [{ cp: -150, pv: [] }] }), true)
  assert.equal(isAcceptable(black, { lines: [{ cp: 150, pv: [] }] }), false)
  assert.equal(isAcceptable(black, { lines: [{ mate: -1, pv: [] }] }), true)
})

test('tanlangan pozitsiyadan boshlash', () => {
  const list = [{ id: 'a' }, { id: 'b' }, { id: 'c' }] as Parameters<typeof startFrom>[0]
  assert.deepEqual(
    startFrom(list, 'c').map((p) => p.id),
    ['c', 'a', 'b'],
  )
  assert.equal(startFrom(list, 'x'), list)
  assert.equal(startFrom(list, undefined), list)
})
