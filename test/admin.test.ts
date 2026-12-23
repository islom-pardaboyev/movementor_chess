import assert from 'node:assert/strict'
import test from 'node:test'
import { buildOverview, queryUsers, usersBetween } from '../shared/admin/rules.ts'
import type { AccountRecord, AdminUser } from '../shared/admin/types.ts'
import { isAllowed, isEmail, normalizeEmail } from '../shared/site/rules.ts'

const NOW = Date.parse('2026-12-20T10:00:00Z')
const at = (day: string) => Date.parse(`${day}T06:00:00Z`)
const account = (uid: string, created: string, seen: string): AccountRecord => ({
  uid,
  email: `${uid}@example.com`,
  createdAt: at(created),
  lastVisit: at(seen),
})

test('umumiy sonlar: tashrif, ro`yxatdan o`tish, streak, review', () => {
  const o = buildOverview(
    {
      accounts: [account('a', '2026-12-20', '2026-12-20'), account('b', '2026-12-01', '2026-12-14')],
      streaks: {
        a: { streak: 3, best: 5, lastDay: '2026-12-19' },
        b: { streak: 9, best: 9, lastDay: '2026-12-10' },
      },
      reviews: [
        { uid: 'a', at: at('2026-12-20') },
        { uid: 'a', at: null },
        { uid: 'deleted', at: at('2026-12-20') },
      ],
    },
    NOW,
  )
  assert.deepEqual(o.totals, {
    users: 2,
    visited: { day: 1, week: 2, month: 2 },
    registered: { day: 1, week: 1, month: 2 },
    activeStreaks: 1,
    streakSum: 3,
    longestStreak: 9,
    reviews: 2,
    reviewsToday: 1,
  })
  assert.deepEqual(
    o.users.map((u) => [u.email, u.streak, u.best, u.reviews]),
    [
      ['a@example.com', 3, 5, 2],
      ['b@example.com', 0, 9, 0],
    ],
  )
  assert.equal(o.series.length, 90)
  assert.deepEqual(o.series.at(-1), { day: '2026-12-20', registrations: 1, reviews: 1 })
})

test('kun chegarasi UTC+5 bo`yicha', () => {
  const late = Date.parse('2026-12-19T20:00:00Z')
  const o = buildOverview(
    { accounts: [{ uid: 'a', email: '', createdAt: late, lastVisit: null }], streaks: {}, reviews: [] },
    NOW,
  )
  assert.equal(o.totals.registered.day, 1)
  assert.equal(o.totals.visited.month, 0)
})

test('jadval: qidiruv, saralash, sahifalash', () => {
  const user = (email: string, reviews: number, lastVisit: number | null): AdminUser => ({
    email,
    createdAt: 0,
    lastVisit,
    streak: 0,
    best: 0,
    today: 0,
    yesterday: 0,
    week: 0,
    days: [],
    reviews,
  })
  const users = [user('ali@x.com', 1, 5), user('vali@x.com', 7, null), user('gani@y.com', 3, 9)]
  const q = { search: '', sort: 'reviews', dir: 'desc', page: 1, size: 2 } as const
  assert.deepEqual(
    queryUsers(users, q).rows.map((u) => u.reviews),
    [7, 3],
  )
  assert.equal(queryUsers(users, q).pages, 2)
  assert.deepEqual(
    queryUsers(users, { ...q, search: ' Y.COM ' }).rows.map((u) => u.email),
    ['gani@y.com'],
  )
  assert.equal(queryUsers(users, { ...q, sort: 'lastVisit', dir: 'asc', size: 3 }).rows.at(-1)!.email, 'vali@x.com')
  assert.equal(queryUsers(users, { ...q, page: 9 }).page, 2)
})

test('ruxsat: faqat tasdiqlangan email, admin yoki ro`yxatdagi', () => {
  const lists = { admins: ['boss@x.com'], allowed: ['friend@x.com'] }
  assert.equal(isAllowed({ email: ' Friend@X.com ', verified: true }, lists), true)
  assert.equal(isAllowed({ email: 'boss@x.com', verified: true }, lists), true)
  assert.equal(isAllowed({ email: 'friend@x.com', verified: false }, lists), false)
  assert.equal(isAllowed({ email: 'other@x.com', verified: true }, lists), false)
  assert.equal(isAllowed(null, lists), false)
  assert.equal(normalizeEmail('  A@B.Com '), 'a@b.com')
  assert.equal(isEmail('a@b.co'), true)
  assert.equal(isEmail('a@b'), false)
  assert.equal(isEmail('a b@c.de'), false)
})

test('chess.com username bo`yicha: necha marta va kim', () => {
  const o = buildOverview(
    {
      accounts: [account('a', '2026-12-01', '2026-12-20'), account('b', '2026-12-01', '2026-12-20')],
      streaks: {},
      reviews: [
        { uid: 'a', at: at('2026-12-18'), username: 'Hikaru' },
        { uid: 'b', at: at('2026-12-20'), username: 'hikaru' },
        { uid: 'b', at: at('2026-12-19'), username: ' HIKARU ' },
        { uid: 'a', at: null, username: 'magnus' },
        { uid: 'a', at: at('2026-12-20') },
        { uid: 'deleted', at: at('2026-12-20'), username: 'magnus' },
      ],
    },
    NOW,
  )
  assert.deepEqual(o.chesscom, [
    {
      username: 'hikaru',
      reviews: 3,
      lastReview: at('2026-12-20'),
      by: [
        { email: 'b@example.com', count: 2 },
        { email: 'a@example.com', count: 1 },
      ],
    },
    { username: 'magnus', reviews: 1, lastReview: null, by: [{ email: 'a@example.com', count: 1 }] },
  ])
})

test('noto`g`ri turdagi Chess.com nomi admin panelni yiqitmaydi', () => {
  const bad = [1, { a: 1 }, ['x'], true].map((username) => ({ uid: 'u', at: null, username: username as never }))
  const accounts = [{ uid: 'u', email: 'a@b.uz', createdAt: 0, lastVisit: null }]
  assert.deepEqual(buildOverview({ accounts, streaks: {}, reviews: bad }).chesscom, [])
})

test('userning kunlik reviewlari: bugun, kecha, 7 kun va 30 kunlik ro`yxat', () => {
  const review = (day: string) => ({ uid: 'a', at: at(day) })
  const o = buildOverview(
    {
      accounts: [account('a', '2026-10-01', '2026-12-20')],
      streaks: {},
      reviews: [
        review('2026-12-20'),
        review('2026-12-19'),
        review('2026-12-19'),
        review('2026-12-14'),
        review('2026-12-13'),
        review('2026-11-20'),
        { uid: 'a', at: null },
      ],
    },
    NOW,
  )
  const u = o.users[0]!
  assert.deepEqual([u.today, u.yesterday, u.week, u.reviews], [1, 2, 4, 7])
  assert.deepEqual(u.days, [
    { day: '2026-12-20', count: 1 },
    { day: '2026-12-19', count: 2 },
    { day: '2026-12-14', count: 1 },
    { day: '2026-12-13', count: 1 },
  ])
})

test('yangi userlar ro`yxatdan o`tgan kun oralig`i bo`yicha tanlanadi', () => {
  const o = buildOverview(
    {
      accounts: [account('a', '2026-12-20', '2026-12-20'), account('b', '2026-12-14', '2026-12-20')],
      streaks: {},
      reviews: [],
    },
    NOW,
  )
  const emails = (from: string, to: string) => usersBetween(o.users, 'createdAt', from, to).map((u) => u.email)
  assert.deepEqual(emails('2026-12-20', '2026-12-20'), ['a@example.com'])
  assert.deepEqual(emails('2026-12-14', '2026-12-20'), ['a@example.com', 'b@example.com'])
})

test('faol userlar oxirgi tashrif kuni bo`yicha tanlanadi', () => {
  const o = buildOverview(
    {
      accounts: [
        account('a', '2026-12-01', '2026-12-20'),
        account('b', '2026-12-01', '2026-12-18'),
        { uid: 'c', email: 'c@example.com', createdAt: at('2026-12-01'), lastVisit: null },
      ],
      streaks: {},
      reviews: [],
    },
    NOW,
  )
  const emails = (from: string) => usersBetween(o.users, 'lastVisit', from, '2026-12-20').map((u) => u.email)
  assert.deepEqual(emails('2026-12-20'), ['a@example.com'])
  assert.deepEqual(emails('2026-12-14'), ['a@example.com', 'b@example.com'])
})
