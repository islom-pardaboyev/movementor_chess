import assert from 'node:assert/strict'
import test from 'node:test'
import { clocksOf } from '../src/features/wrapped/clock.ts'
import { comebackOf, findComeback } from '../src/features/wrapped/comeback.ts'
import {
  fasterShare,
  hoursPlayed,
  matesOf,
  monthsOf,
  movesOf,
  streakOf,
  styleOf,
  thinkOf,
  favouriteLineOf,
  versusOf,
} from '../src/features/wrapped/insights.ts'
import type { YearGame } from '../src/features/wrapped/types.ts'
import { timeOf } from '../src/features/wrapped/year.ts'

const at = (month: number, day: number, hour: number) => new Date(2026, month, day, hour).getTime() / 1000

let n = 0
const game = (p: Partial<YearGame> = {}): YearGame => {
  const end = p.end ?? at(p.month ?? 0, 10, 12) + n
  return {
    id: `g${n++}`,
    raw: {},
    mode: 'blitz',
    rated: true,
    side: 'w',
    outcome: 'win',
    mated: false,
    me: 'Me',
    foe: 'Foe',
    rating: 1000,
    foeRating: 1000,
    start: end - 600,
    end,
    month: 0,
    opening: 'Vienna Game',
    sans: ['e4', 'e5', 'Nc3', 'Nf6'],
    ...p,
  }
}
const clocked = (times: string[], control = '180+2') =>
  `[TimeControl "${control}"]\n\n` + times.map((t, i) => `${i + 1}. e4 {[%clk ${t}]}`).join(' ') + ' 1-0'

test('monthsOf: results are counted per month', () => {
  const months = monthsOf([
    game({ month: 0 }),
    game({ month: 0, outcome: 'loss' }),
    game({ month: 11, outcome: 'draw' }),
  ])
  assert.equal(months.length, 12)
  assert.deepEqual(months[0], { win: 1, draw: 0, loss: 1 })
  assert.deepEqual(months[11], { win: 0, draw: 1, loss: 0 })
})

test('hoursPlayed: daily games are left out', () => {
  const games = [
    game({ start: 0, end: 3600 }),
    game({ start: 0, end: 5400 }),
    game({ start: 0, end: 90000, mode: 'daily' }),
  ]
  assert.equal(hoursPlayed(games), 3)
})

test('timeOf: peak hour, late share and results before and after midnight', () => {
  const t = timeOf([
    game({ start: at(0, 10, 1), outcome: 'loss' }),
    game({ start: at(0, 10, 21) }),
    game({ start: at(0, 10, 21) }),
    game({ start: at(0, 10, 12), outcome: 'loss' }),
  ])!
  assert.equal(t.peak, 21)
  assert.equal(t.late, 75)
  assert.equal(t.winBefore, 67)
  assert.equal(t.winAfter, 0)
})

test('movesOf: only my moves are counted, castling moves the king', () => {
  const m = movesOf([
    game({ sans: ['Nf3', 'Nc6', 'e4', 'e5', 'O-O', 'Qh4', 'Ne5', 'a6'] }),
    game({ side: 'b', sans: ['e4', 'O-O-O', 'd4', 'Nxe5+', 'c4', 'e1=Q#'] }),
  ])
  assert.deepEqual(m.pieces, { k: 2, q: 0, r: 0, b: 0, n: 3 })
  assert.deepEqual(m.top, { square: 'e5', count: 2, piece: 'n' })
  assert.equal(m.visits.length, 64)
  assert.equal(m.visits[28], 2)
  assert.equal(
    m.visits.reduce((a, b) => a + b, 0),
    7,
  )
  assert.equal(m.least.count, 0)
})

test('favouriteLineOf: the most common moves, three deep with White', () => {
  const line = (sans: string[], k: number, p: Partial<YearGame> = {}) =>
    Array.from({ length: k }, () => game({ sans, ...p }))
  const found = favouriteLineOf([
    ...line(['e4', 'e5', 'Nc3', 'Nf6'], 4),
    ...line(['e4', 'e5', 'Nc3', 'Nc6'], 2, { outcome: 'loss' }),
    ...line(['e4', 'e5', 'Nf3', 'Nc6'], 1),
    ...line(['e4', 'c5', 'Nf3', 'd6'], 3),
    ...line(['e4', 'e6', 'd4', 'd5'], 1),
    ...line(['d4', 'd5', 'c4', 'e6'], 1),
  ])!
  assert.deepEqual(found, {
    side: 'w',
    total: 12,
    moves: ['e4', 'e5', 'Nc3'],
    n: 6,
    name: 'Vienna Game',
    win: 67,
  })
  assert.equal(favouriteLineOf([game()]), null)
})

test('favouriteLineOf: with Black the line ends on the player’s own second move', () => {
  const found = favouriteLineOf(
    Array.from({ length: 10 }, () => game({ side: 'b', sans: ['e4', 'c5', 'Nf3', 'd6', 'd4'] })),
  )!
  assert.equal(found.side, 'b')
  assert.deepEqual(found.moves, ['e4', 'c5', 'Nf3', 'd6'])
  assert.equal(found.n, 10)
})

test('favouriteLineOf: games from a set position are left out', () => {
  const themed = game({ sans: ['Qh5', 'g6', 'Qe2', 'd6'] })
  themed.raw = { ...themed.raw, pgn: '[SetUp "1"]\n[FEN "4k3/8/8/8/8/8/8/4K2Q w - - 0 1"]\n\n1. Qh5' }
  assert.equal(favouriteLineOf(Array.from({ length: 8 }, () => themed)), null)
})

test('clocksOf: clock readings and the time control', () => {
  const c = clocksOf(clocked(['0:03:00', '0:02:58.5'], '180+2'))!
  assert.deepEqual(c, { base: 180, increment: 2, left: [180, 178.5] })
  assert.equal(clocksOf(clocked(['0:03:00'], '1/86400')), null)
  assert.equal(clocksOf('1. e4 e5'), null)
})

test('thinkOf: the longest think and the usual time', () => {
  const used = [0, 0]
  const times = Array.from({ length: 50 }, (_, i) => {
    used[i % 2]! += Math.floor(i / 2) === 10 ? 92 : 2
    return new Date((600 - used[i % 2]!) * 1000).toISOString().slice(11, 19)
  })
  const think = thinkOf([game({ sans: times.map(() => 'e4'), raw: { pgn: clocked(times, '600') } })])!
  assert.equal(think.seconds, 92)
  assert.equal(think.move, 11)
  assert.equal(think.median, 2)
  assert.equal(thinkOf([game()]), null)
})

test('fasterShare: games in which I used less clock than my opponent', () => {
  const quick = clocked(['0:09:50', '0:09:00', '0:09:40', '0:08:00'], '600')
  const slow = clocked(['0:08:00', '0:09:50', '0:07:00', '0:09:40'], '600')
  const make = (pgn: string) => game({ sans: ['e4', 'e5', 'd4', 'd5'], raw: { pgn } })
  assert.equal(
    fasterShare([...Array.from({ length: 6 }, () => make(quick)), ...Array.from({ length: 4 }, () => make(slow))]),
    60,
  )
  assert.equal(fasterShare([make(quick)]), null)
})

test('matesOf: the piece that mates most and the fastest mate', () => {
  const m = matesOf([
    game({ mated: true, sans: ['e4', 'e5', 'Bc4', 'Nc6', 'Qh5', 'Nf6', 'Qxf7#'] }),
    game({ mated: true, sans: ['f3', 'e5', 'g4', 'Qh4#'], side: 'b' }),
    game({ mated: true, sans: Array.from({ length: 40 }, () => 'e4').concat('O-O-O#') }),
    game({ mated: false }),
  ])!
  assert.deepEqual(m, { n: 3, piece: 'q', count: 2, fastest: 2 })
  assert.equal(matesOf([game()]), null)
})

test('streakOf: the longest run of wins with its dates', () => {
  const day = (d: number, outcome: YearGame['outcome']) => game({ end: at(9, d, 12), outcome })
  const s = streakOf([day(1, 'win'), day(2, 'loss'), day(3, 'win'), day(4, 'win'), day(5, 'win'), day(6, 'draw')])!
  assert.deepEqual([s.n, s.from, s.to], [3, at(9, 3, 12), at(9, 5, 12)])
  assert.equal(streakOf([day(1, 'win')]), null)
})

test('versusOf: results against one opponent in order', () => {
  const list = [game({ foe: 'Rival', outcome: 'loss' }), game(), game({ foe: 'rival', outcome: 'draw' })]
  assert.deepEqual(versusOf(list, 'Rival'), ['loss', 'draw'])
})

test('styleOf: attack is my share of all checks, night is the late share', () => {
  const checks = Array.from({ length: 10 }, () => game({ sans: ['Qh5+', 'g6', 'Bb5+', 'c6', 'a3', 'Qa5+'] }))
  const s = styleOf(checks)
  assert.equal(s.attack, 67)
  assert.equal(s.speed, null)
  assert.equal(s.night, 0)
  assert.equal(styleOf([game()]).attack, null)
})

const QUEEN_DOWN = ['e4', 'e5', 'Qh5', 'Nc6', 'Qxe5+', 'Nxe5', 'd4', 'a6', 'dxe5', 'a5', 'Nc3', 'a4']

test('comebackOf: a win after being behind for two moves in a row', () => {
  const c = comebackOf({ sans: QUEEN_DOWN, side: 'w', outcome: 'win' })!
  assert.equal(c.deficit, 5)
  assert.equal(c.ply, 7)
  assert.equal(c.balance.length, QUEEN_DOWN.length)
  assert.equal(c.balance[5], -8)
  assert.equal(comebackOf({ sans: QUEEN_DOWN, side: 'w', outcome: 'loss' }), null)
})

test('comebackOf: a traded queen is not a comeback', () => {
  const trade = ['d4', 'd5', 'c4', 'dxc4', 'Qa4+', 'Qd7', 'Qxd7+', 'Bxd7', 'e3', 'b5', 'a4', 'c6']
  assert.equal(comebackOf({ sans: trade, side: 'w', outcome: 'win' }), null)
})

test('findComeback: counts them and keeps the deepest', () => {
  const found = findComeback([
    game({ sans: QUEEN_DOWN, foe: 'Deep' }),
    game({ sans: QUEEN_DOWN, outcome: 'loss' }),
    game(),
  ])!
  assert.equal(found.count, 1)
  assert.equal(found.best.foe, 'Deep')
  assert.equal(found.best.deficit, 5)
  assert.equal(findComeback([game()]), null)
})
