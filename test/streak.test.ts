import assert from 'node:assert/strict'
import test from 'node:test'
import { isPlausibleDay, localDay, visit } from '../shared/streak/rules.ts'
import type { StreakDoc } from '../shared/streak/types.ts'

const run = (...days: string[]) => {
  let doc: StreakDoc | undefined
  return days.map((d) => {
    const r = visit(doc, d)
    doc = r.doc
    return r.result
  })
}

test('1-kun: streak 1, toast yo`q', () => {
  assert.deepEqual(run('2026-03-10')[0], { streak: 1, best: 1, incremented: false })
})
test('ketma-ket kunlar oshadi, shu kun qayta kirish o`zgartirmaydi', () => {
  const [, two, again, three] = run('2026-03-10', '2026-03-11', '2026-03-11', '2026-03-12')
  assert.deepEqual(two, { streak: 2, best: 2, incremented: true })
  assert.deepEqual(again, { streak: 2, best: 2, incremented: false })
  assert.equal(three!.streak, 3)
})
test('kun o`tkazilsa 1 dan boshlanadi, rekord qoladi', () => {
  const r = run('2026-03-10', '2026-03-11', '2026-03-13')
  assert.deepEqual(r[2], { streak: 1, best: 2, incremented: false })
})
test('oy va yil chegarasi', () => {
  assert.equal(run('2026-12-31', '2027-01-01')[1]!.streak, 2)
  assert.equal(run('2028-02-28', '2028-02-29', '2028-03-01')[2]!.streak, 3)
})
test('orqadagi sana streak`ni buzmaydi', () => {
  assert.equal(run('2026-03-10', '2026-03-11', '2026-03-10')[2]!.streak, 2)
})
test('streakUntil faqat 2+ kunda', () => {
  const first = visit(undefined, '2026-03-10').doc
  assert.equal(first.streakUntil, '')
  assert.equal(visit(first, '2026-03-11').doc.streakUntil, '2026-03-12')
})
test('mijoz sanasi serverdan ko`pi bilan 1 kun farq qiladi', () => {
  const now = new Date('2026-03-10T23:00:00Z')
  assert.ok(isPlausibleDay('2026-03-11', now))
  assert.ok(!isPlausibleDay('2026-03-13', now))
  assert.ok(!isPlausibleDay('2026-02-30', now))
  assert.ok(!isPlausibleDay(20260310, now))
  assert.equal(localDay(new Date(2026, 0, 5, 1)), '2026-01-05')
})
