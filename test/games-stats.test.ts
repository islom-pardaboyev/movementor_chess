import assert from 'node:assert/strict'
import test from 'node:test'
import type { GameInfo } from '../src/analysis/types.ts'
import {
  accuracySeries,
  averageAccuracy,
  groupByDay,
  isNotReviewed,
  outcomeOf,
  rapidRating,
  tally,
  type RowStatus,
} from '../src/pages/games/stats.ts'

const at = (y: number, m: number, d: number, h = 12) => Math.floor(new Date(y, m - 1, d, h).getTime() / 1000)
let n = 0
const game = (p: Partial<GameInfo>): GameInfo => ({
  id: `g${n++}`,
  pgn: '',
  white: 'me',
  black: 'opp',
  result: '1-0',
  opening: '',
  timeClass: 'rapid',
  date: at(2026, 12, 17),
  ...p,
})
const st = (p: Partial<RowStatus>): RowStatus => ({ acc: null, reviewed: false, bl: null, mi: null, ...p })

test('outcomeOf: natija mening tomonimdan, ism registrga bog`liq emas', () => {
  assert.equal(outcomeOf(game({}), 'ME'), 'win')
  assert.equal(outcomeOf(game({ result: '0-1' }), 'me'), 'loss')
  assert.equal(outcomeOf(game({ result: '0-1', white: 'opp', black: 'me' }), 'me'), 'win')
  assert.equal(outcomeOf(game({ result: '1/2-1/2' }), 'me'), 'draw')
  assert.equal(outcomeOf(game({ result: '*' }), 'me'), null)
})

test('tally: g`alaba, durang, mag`lubiyat', () => {
  const list = [game({}), game({ result: '0-1' }), game({ result: '0-1' }), game({ result: '1/2-1/2' })]
  assert.deepEqual(tally(list, 'me'), { win: 1, draw: 1, loss: 2 })
})

test('groupByDay: mahalliy kun bo`yicha, bugun belgilanadi, tartib saqlanadi', () => {
  const now = new Date(2026, 11, 21, 23, 0)
  const list = [
    game({ date: at(2026, 12, 21, 22) }),
    game({ date: at(2026, 12, 21, 1) }),
    game({ date: at(2026, 12, 17, 19) }),
  ]
  const groups = groupByDay(list, now)
  assert.equal(groups.length, 2)
  assert.equal(groups[0]!.today, true)
  assert.equal(groups[0]!.games.length, 2)
  assert.equal(groups[1]!.today, false)
  assert.equal(groups[1]!.date.getDate(), 17)
})

test('rapidRating: eng yangi va eng eski rapid partiyadan o`zgarish', () => {
  const list = [
    game({ date: at(2026, 12, 21), whiteRating: 339 }),
    game({ date: at(2026, 12, 19), timeClass: 'blitz', whiteRating: 900 }),
    game({ date: at(2026, 12, 17), whiteRating: 360 }),
  ]
  const r = rapidRating(list, 'me')!
  assert.equal(r.now, 339)
  assert.equal(r.delta, -21)
  assert.equal(r.since, at(2026, 12, 17))
  assert.equal(rapidRating([list[1]!], 'me'), null)
  assert.equal(rapidRating([list[0]!], 'me')!.delta, null)
})

test('aniqlik: o`rtacha va sparkline (eskisidan yangisiga)', () => {
  const a = game({ date: at(2026, 12, 20) })
  const b = game({ date: at(2026, 12, 18) })
  const c = game({ date: at(2026, 12, 19) })
  const s = { [a.id]: st({ acc: 80 }), [b.id]: st({ acc: 60 }), [c.id]: st({}) }
  assert.equal(averageAccuracy([a, b, c], s), 70)
  assert.deepEqual(accuracySeries([a, b, c], s), [60, 80])
  assert.equal(averageAccuracy([c], s), null)
})

test('isNotReviewed: holat hali yuklanmagan partiya sanalmaydi', () => {
  const a = game({})
  const b = game({})
  const s = { [a.id]: st({ acc: 70 }) }
  assert.equal(isNotReviewed(a, s), true)
  assert.equal(isNotReviewed(b, s), false)
  assert.equal(isNotReviewed(a, { [a.id]: st({ reviewed: true, acc: 70 }) }), false)
})
