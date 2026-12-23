import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { Chess } from 'chess.js'
import { aiPrompt, PROMPT_EXAMPLE } from '../shared/drills/prompt.ts'
import { CATEGORIES } from '../shared/drills/types.ts'
import {
  applyDrillAction,
  groupOf,
  isFeasible,
  parseAction,
  parseDrill,
  parseImport,
  verdict,
} from '../shared/drills/rules.ts'
import type { Drill, DrillInput } from '../shared/drills/types.ts'

const KPK = '4k3/8/4K3/8/8/8/4P3/8 w - - 0 1'
const title = { uz: 'Piyoda', en: 'Pawn', ru: 'Пешка' }
const raw = { category: 'pawn', goal: 'win', level: 'beginner', fen: KPK, title }
const input: DrillInput = {
  ...raw,
  category: 'pawn',
  goal: 'win',
  level: 'beginner',
  hint: null,
  moves: null,
  solution: null,
}

const after = (fen: string, ...moves: string[]) => {
  const c = new Chess(fen)
  for (const m of moves) c.move(m)
  return c
}

test('to`g`ri mashq qabul qilinadi, ortiqcha maydonlar tashlanadi', () => {
  assert.deepEqual(parseDrill({ ...raw, junk: 1 }), { ok: true, drill: input })
})

test('yaroqsiz mashqlar sababi bilan rad etiladi', () => {
  const bad = [
    { ...raw, category: 'x' },
    { ...raw, goal: 'lose' },
    { ...raw, level: 4 },
    { ...raw, title: { uz: 'a', en: 'b' } },
    { ...raw, hint: { uz: 'a' } },
    { ...raw, moves: 0 },
    { ...raw, fen: 'abc' },
    { ...raw, fen: '8/8/4K3/8/8/8/4P3/8 w - - 0 1' },
    { ...raw, fen: '4k3/8/8/8/8/8/8/K3R3 w - - 0 1' },
    { ...raw, fen: '4k2R/8/4K3/8/8/8/8/8 b - - 0 1' },
  ]
  for (const b of bad) {
    const r = parseDrill(b)
    assert.equal(r.ok, false, JSON.stringify(b))
  }
})

test('import: bitta obyekt, massiv va ``` o`ramidagi JSON', () => {
  const one = parseImport(JSON.stringify(raw))
  assert.ok(one.ok && one.items.length === 1)
  const many = parseImport('```json\n' + JSON.stringify([raw, { ...raw, goal: 'x' }]) + '\n```')
  assert.ok(many.ok)
  assert.deepEqual(
    many.items.map((i) => i.ok),
    [true, false],
  )
  assert.equal(parseImport('salom').ok, false)
  assert.equal(parseImport('[]').ok, false)
  assert.equal(parseImport(JSON.stringify(Array(101).fill(raw))).ok, false)
})

test('yutish: mot qilsa o`tadi, pat yoki mot yesa o`tmaydi', () => {
  const win = { goal: 'win' as const, moves: null }
  assert.equal(verdict(win, after(KPK), 'w'), 'playing')
  assert.equal(verdict(win, after('4k3/8/4K3/8/8/8/8/7R w - - 0 1', 'Rh8#'), 'w'), 'passed')
  assert.equal(verdict(win, after('k7/8/1K6/8/8/8/8/2Q5 w - - 0 1', 'Qc7'), 'w'), 'failed')
  assert.equal(verdict(win, after('4r1k1/8/8/8/8/8/5PPP/6K1 b - - 0 1', 'Re1#'), 'w'), 'failed')
})

test('yutish chegarasi: oxirgi yurishda mot bo`lmasa o`tmaydi', () => {
  const c = after(KPK, 'e3')
  assert.equal(verdict({ goal: 'win', moves: 1 }, c, 'w'), 'failed')
  assert.equal(verdict({ goal: 'win', moves: 2 }, c, 'w'), 'playing')
})

test('durang: pat yoki yetarli yurishga chidash o`tadi, mot yesa o`tmaydi', () => {
  const draw = { goal: 'draw' as const, moves: 1 }
  const mine = after(KPK, 'e3')
  assert.equal(verdict(draw, mine, 'w'), 'playing')
  mine.move('Kd8')
  assert.equal(verdict(draw, mine, 'w'), 'limit')
  assert.equal(verdict({ goal: 'draw', moves: null }, mine, 'w'), 'playing')
  assert.equal(verdict(draw, after('6k1/8/8/8/8/8/5PPP/4r1K1 w - - 0 1'), 'w'), 'failed')
})

test('engine tekshiruvi: maqsadga yetib bo`ladimi', () => {
  assert.equal(isFeasible('win', 95), true)
  assert.equal(isFeasible('win', 55), false)
  assert.equal(isFeasible('draw', 50), true)
  assert.equal(isFeasible('draw', 5), false)
})

test('guruh kategoriyadan aniqlanadi', () => {
  assert.equal(groupOf('attacking'), 'drills')
  assert.equal(groupOf('rook'), 'endgames')
})

test('admin amallari: qo`shish, takror, yangilash, yashirish, o`chirish', () => {
  let n = 0
  const id = () => `d${++n}`
  const added = applyDrillAction([], { action: 'add', drills: [input, input] }, id)
  assert.ok(Array.isArray(added))
  assert.deepEqual(added, [{ ...input, id: 'd1', hidden: false }])
  assert.equal(applyDrillAction(added, { action: 'add', drills: [input] }, id), 'duplicate')
  const hidden = applyDrillAction(added, { action: 'hide', id: 'd1', hidden: true }, id) as Drill[]
  assert.equal(hidden[0]!.hidden, true)
  const updated = applyDrillAction(hidden, { action: 'update', id: 'd1', drill: { ...input, moves: 9 } }, id) as Drill[]
  assert.deepEqual([updated[0]!.moves, updated[0]!.hidden], [9, true])
  assert.equal(applyDrillAction(added, { action: 'remove', id: 'zz' }, id), 'not-found')
  assert.deepEqual(applyDrillAction(added, { action: 'remove', id: 'd1' }, id), [])
  const full = Array.from({ length: 500 }, (_, i) => ({ ...input, fen: `${i}`, id: `${i}`, hidden: false }))
  assert.equal(applyDrillAction(full, { action: 'add', drills: [input] }, id), 'full')
})

test('admin so`rovi serverda qayta tekshiriladi', () => {
  assert.deepEqual(parseAction({ action: 'add', drills: [raw] }), { action: 'add', drills: [input] })
  assert.equal(parseAction({ action: 'add', drills: [raw, { ...raw, fen: 'abc' }] }), null)
  assert.equal(parseAction({ action: 'add', drills: [] }), null)
  assert.deepEqual(parseAction({ action: 'update', id: 'a', drill: raw }), { action: 'update', id: 'a', drill: input })
  assert.deepEqual(parseAction({ action: 'hide', id: 'a', hidden: true }), { action: 'hide', id: 'a', hidden: true })
  assert.equal(parseAction({ action: 'hide', id: 'a' }), null)
  assert.deepEqual(parseAction({ action: 'remove', id: 'a' }), { action: 'remove', id: 'a' })
  assert.equal(parseAction({ action: 'remove' }), null)
  assert.equal(parseAction(null), null)
})

test('boshlang`ich mashqlar fayli to`liq yaroqli', () => {
  const r = parseImport(readFileSync(new URL('../data/starter-drills.json', import.meta.url), 'utf8'))
  assert.ok(r.ok)
  assert.deepEqual(
    r.items.filter((i) => !i.ok),
    [],
  )
  const parsed = r.items.flatMap((i) => (i.ok ? [i.drill] : []))
  assert.equal(new Set(parsed.map((d) => `${d.fen}|${d.goal}`)).size, parsed.length)
})

test('AI uchun prompt: namunasi yaroqli, barcha kategoriyalar bor', () => {
  assert.equal(parseDrill(PROMPT_EXAMPLE).ok, true)
  for (const c of CATEGORIES) assert.ok(aiPrompt.includes(c))
})

test('yutqazilgan durang mashqi chegarada ham o`tmaydi', () => {
  const lost = after('3qk3/8/8/8/8/8/8/4K3 w - - 0 1', 'Kf2', 'Qd6')
  assert.equal(verdict({ goal: 'draw', moves: 1 }, lost, 'w'), 'limit')
  assert.equal(isFeasible('draw', 0), false)
})

test('dizayn formatidagi JSON ham qabul qilinadi', () => {
  const r = parseDrill({
    title: 'Philidor',
    category: 'Rook',
    goal: 'draw',
    level: 2,
    side: 'b',
    fen: '4k3/R7/8/3KP3/8/8/8/7r b - - 0 1',
  })
  assert.ok(r.ok)
  assert.deepEqual([r.drill.category, r.drill.level, r.drill.title.ru], ['rook', 'intermediate', 'Philidor'])
  assert.equal(parseDrill({ ...raw, category: 'Minor piece', level: 1 }).ok, true)
  assert.equal(parseDrill({ ...raw, side: 'b' }).ok, false)
})

test('tahrirlash: bitta mashq obyekti (hint va moves null) qayta o‘qiladi', () => {
  const input = {
    category: 'rook',
    goal: 'win',
    level: 'beginner',
    fen: '4k3/8/8/8/8/8/8/R3K3 w - - 0 1',
    title: { uz: 'a', en: 'b', ru: 'c' },
    hint: null,
    moves: null,
    solution: null,
  }
  const parsed = parseImport(JSON.stringify(input, null, 2))
  assert.ok(parsed.ok && parsed.items[0]!.ok)
  assert.deepEqual(parsed.items[0].drill, input)
})

test('best: yechim chizig‘i tekshiriladi va natija shu bo‘yicha', () => {
  const fen = '6k1/5ppp/8/8/8/8/5PPP/3RR1K1 w - - 0 1'
  const base = { category: 'attacking', goal: 'best', level: 'beginner', fen, title: 'x' }
  for (const solution of [undefined, [], ['Re8', 'Kh7'], ['Re9'], 'Re8#'])
    assert.equal(parseDrill({ ...base, solution }).ok, false)
  const ok = parseDrill({ ...base, solution: ['Re8'], moves: 3 })
  assert.ok(ok.ok)
  assert.deepEqual([ok.drill.solution, ok.drill.moves], [['Re8#'], null])

  const drill = { goal: 'best' as const, moves: null, solution: ['Re7', 'Kf8', 'Rde1'] }
  const after = (...moves: string[]) => {
    const c = new Chess(fen)
    for (const m of moves) c.move(m)
    return verdict(drill, c, 'w')
  }
  assert.equal(after(), 'playing')
  assert.equal(after('Re7', 'Kf8'), 'playing')
  assert.equal(after('Re7', 'Kf8', 'Rde1'), 'passed')
  assert.equal(after('h3'), 'failed')
  assert.equal(after('Re8#'), 'passed')
})
