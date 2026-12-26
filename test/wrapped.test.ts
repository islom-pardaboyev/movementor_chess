import assert from 'node:assert/strict'
import test from 'node:test'
import { Chess } from 'chess.js'
import { brilliantAt, materialOffered } from '../src/analysis/classify.ts'
import { USERNAME, wrappedShown, wrappedYear } from '../src/features/wrapped/config.ts'
import { deckOf } from '../src/features/wrapped/deck.ts'
import { crc32, zipOf } from '../src/features/wrapped/files.ts'
import { fit, fitLines, fitName } from '../src/features/wrapped/fit.ts'
import { legendOf, legendStats } from '../src/features/wrapped/legend.ts'
import { familyOf } from '../src/features/wrapped/openings.ts'
import { SAMPLE } from '../src/features/wrapped/sample.ts'
import { candidatesOf, moveAt } from '../src/features/wrapped/scan.ts'
import { BARS, DRUMS, moodOf, NOTES, STEMS, STEPS } from '../src/features/wrapped/score.ts'
import { at as spot, menOf } from '../src/features/wrapped/squares.ts'
import type { WrappedData, YearGame } from '../src/features/wrapped/types.ts'
import {
  bestWinOf,
  buildYear,
  nemesisOf,
  openingOf,
  ratingOf,
  readGame,
  sansOf,
  timeOf,
} from '../src/features/wrapped/year.ts'
import { wrappedTexts } from '../src/i18n/wrapped/index.ts'
import type { RawGame } from '../src/lib/chesscom.ts'

const when = (month: number, day = 10, hour = 12) => new Date(2026, month, day, hour).getTime() / 1000
const ITALIAN = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd4', 'exd4', 'cxd4', 'Bb4+']

let n = 0
const game = (p: Partial<YearGame> & { month?: number }): YearGame => {
  const end = when(p.month ?? 0) + n
  return {
    id: `g${n++}`,
    raw: {},
    mode: 'blitz',
    rated: true,
    side: 'w',
    outcome: 'win',
    mated: false,
    me: 'Me',
    foe: `foe${n}`,
    rating: 1000,
    foeRating: 1000,
    start: end,
    end,
    month: 0,
    opening: 'Italian Game',
    sans: ITALIAN,
    ...p,
  }
}
const many = (k: number, p: Partial<YearGame>) => Array.from({ length: k }, () => game(p))

const raw = (p: Partial<RawGame> = {}): RawGame => ({
  url: 'https://www.chess.com/game/live/1',
  rules: 'chess',
  rated: true,
  time_class: 'blitz',
  end_time: when(2),
  pgn: '[UTCDate "2026.03.10"]\n[UTCTime "01:30:00"]\n[ECOUrl "https://www.chess.com/openings/Italian-Game-Two-Knights-Defense"]\n\n1. e4 {[%clk 0:03:00]} 1... e5 {[%clk 0:02:59]} 2. Nf3 Nc6 3. Bc4 1-0',
  white: { username: 'Me', rating: 1200, result: 'win' },
  black: { username: 'Foe', rating: 1300, result: 'resigned' },
  ...p,
})

test('sansOf: soat izohlari va yuriş raqamlari taşlanadi', () => {
  assert.deepEqual(sansOf(raw().pgn!), ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4'])
  assert.deepEqual(sansOf('[A "b"]\n\n1. e4 e5 2. O-O O-O-O 0-1'), ['e4', 'e5', 'O-O', 'O-O-O'])
})

test('readGame: ism registrga bog‘liq emas, natija mening tomonimdan', () => {
  const mine = readGame(raw(), 'me', 2)!
  assert.equal(mine.side, 'w')
  assert.equal(mine.outcome, 'win')
  assert.equal(mine.opening, 'Italian Game')
  assert.equal(mine.start, Date.UTC(2026, 2, 10, 1, 30) / 1000)
  const theirs = readGame(raw(), 'FOE', 2)!
  assert.deepEqual([theirs.side, theirs.outcome, theirs.foe, theirs.rating], ['b', 'loss', 'Me', 1300])
})

test('readGame: boşqa qoidali va PGN’siz partiyalar olinmaydi', () => {
  assert.equal(readGame(raw({ rules: 'chess960' }), 'me', 0), null)
  assert.equal(readGame(raw({ pgn: undefined }), 'me', 0), null)
  assert.equal(readGame(raw({ time_class: 'other' }), 'me', 0), null)
})

test('buildYear: yiğindilar mos keladi', () => {
  const list = [
    ...many(3, { outcome: 'win', mated: true }),
    ...many(2, { outcome: 'draw', mode: 'rapid' }),
    ...many(4, { outcome: 'loss', mode: 'bullet' }),
  ]
  const y = buildYear(list, 'me', 2026, Date.UTC(2026, 0, 10) / 1000)
  assert.equal(y.games.total, 9)
  assert.equal(y.games.win + y.games.draw + y.games.loss, 9)
  assert.deepEqual(y.games.modes, { blitz: 3, rapid: 2, bullet: 4, daily: 0 })
  assert.equal(y.hoursPerGame, 24)
  assert.equal(y.user, 'Me')
  assert.deepEqual(y.quiet, { kind: 'mates', n: 3 })
  assert.equal(y.legend, null)
})

test('buildYear: mat ham, ğalaba ham bölmasa partiyalar soni körsatiladi', () => {
  assert.deepEqual(buildYear(many(2, { outcome: 'win' }), 'me', 2026).quiet, { kind: 'wins', n: 2 })
  assert.deepEqual(buildYear(many(2, { outcome: 'loss' }), 'me', 2026).quiet, { kind: 'games', n: 2 })
})

test('ratingOf: keç boşlaş, böş oylar va haqiqiy çöqqi', () => {
  const r = ratingOf([
    game({ month: 2, rating: 900 }),
    game({ month: 2, rating: 950 }),
    game({ month: 5, rating: 1200 }),
    game({ month: 5, rating: 1100 }),
    game({ month: 7, rating: 1050 }),
    game({ month: 7, rating: 2000, rated: false }),
  ])!
  assert.deepEqual(r.line, [null, null, 900, 900, 900, 1200, 1200, 1050, null, null, null, null])
  assert.deepEqual([r.start, r.startMonth, r.now, r.peak, r.peakMonth], [900, 2, 1050, 1200, 5])
  assert.equal(ratingOf([game({ rated: false })]), null)
})

test('timeOf: tungi partiyalar sanaladi, kunlik partiyalar yöq', () => {
  const t = timeOf([
    game({ start: when(0, 10, 2) }),
    game({ start: when(0, 10, 21), mode: 'bullet' }),
    game({ start: when(0, 10, 21) }),
    game({ start: when(0, 11, 3), mode: 'daily' }),
  ])!
  assert.equal(t.night, 1)
  assert.equal(t.hours[21], 2)
  assert.equal(t.bullet, true)
  assert.equal(t.day, new Date(2026, 0, 10).getDay())
  assert.equal(timeOf([game({ mode: 'daily' })]), null)
})

test('nemesisOf: eng köp yutqazilgan raqib, kam uçraşganlar emas', () => {
  const list = [
    ...many(4, { foe: 'Rival', outcome: 'loss' }),
    game({ foe: 'rival', outcome: 'win' }),
    ...many(2, { foe: 'Rare', outcome: 'loss' }),
    ...many(5, { foe: 'Even', outcome: 'loss' }),
    ...many(5, { foe: 'Even', outcome: 'win' }),
  ]
  assert.deepEqual(nemesisOf(list), { name: 'Rival', win: 1, draw: 0, loss: 4 })
  assert.equal(nemesisOf(many(5, { foe: 'x', outcome: 'win' })), null)
})

test('bestWinOf: faqat kuçliroq raqib ustidan reytingli ğalaba', () => {
  const best = game({ foeRating: 1250, foe: 'Big', month: 4 })
  const list = [game({ foeRating: 1100 }), best, game({ foeRating: 1900, outcome: 'loss' })]
  assert.deepEqual(bestWinOf([...list, game({ foeRating: 1900, rated: false })]), {
    id: best.id,
    name: 'Big',
    their: 1250,
    mine: 1000,
    mode: 'blitz',
    day: 10,
    month: 4,
  })
  assert.equal(bestWinOf([game({ foeRating: 900 })]), null)
})

test('openingOf: eng köp oila va oxirgi umumiy yuriş', () => {
  const o = openingOf([...many(3, {}), game({ opening: 'French Defense', sans: ['e4', 'e6'] })], 'w')!
  assert.equal(o.name, 'Italian Game')
  assert.equal(o.games, 3)
  assert.equal(o.win, 100)
  assert.deepEqual(o.move, ['c2', 'c3'])
  assert.equal(openingOf(many(3, {}), 'b'), null)
})

test('familyOf: Chess.com havolasidan debyut oilasi', () => {
  const of = (slug: string) => familyOf(`[ECOUrl "https://www.chess.com/openings/${slug}"]`)
  assert.equal(of('Caro-Kann-Defense-Advance-Variation-3...c5'), 'Caro-Kann Defense')
  assert.equal(of('Queens-Gambit-Declined-3.Nc3-Nf6'), 'Queen’s Gambit Declined')
  assert.equal(of('Ruy-Lopez-Opening-Morphy-Defense'), 'Ruy Lopez')
  assert.equal(of('Queens-Pawn-Opening-Accelerated-London-System-2...d5'), 'London System')
  assert.equal(of('Owens-Defense...4.Nf3-Bb4-5.Bd3-Nf6'), 'Owen’s Defense')
  assert.equal(of('Undefined'), '')
  assert.equal(familyOf('[White "a"]'), '')
})

test('debyut tarjimalari uz va ru da bir xil röyxat', () => {
  const keys = (l: 'uz' | 'ru') => Object.keys(wrappedTexts[l].opening.names)
  assert.deepEqual(keys('uz'), keys('ru'))
  assert.ok(keys('uz').includes('Italian Game'))
})

test('legendOf: 30 partiya va 12 ğalabadan kam bölsa afsona yöq', () => {
  assert.equal(legendOf(many(29, {})), null)
  assert.equal(legendOf([...many(11, {}), ...many(40, { outcome: 'loss' })]), null)
})

test('legendOf: tez matlar Tal’ni, kam mağlubiyat Petrosyan’ni beradi', () => {
  const long = (k: number) => Array.from({ length: k }, () => 'Nf3')
  const quick = [...many(20, { mated: true, sans: long(50) }), ...many(20, { outcome: 'loss', sans: long(60) })]
  assert.equal(legendOf(quick)?.id, 'tal')
  assert.equal(legendOf(quick)?.value, 100)
  const solid = [
    ...many(18, { side: 'b', opening: '', sans: long(56) }),
    ...many(20, { side: 'b', opening: '', outcome: 'draw', sans: long(80) }),
    ...many(2, { side: 'b', opening: '', outcome: 'loss', sans: long(80) }),
  ]
  assert.deepEqual(legendOf(solid), { id: 'petrosian', value: 5 })
  assert.equal(legendStats(solid).fischer, null)
  assert.equal(legendStats(solid).carlsen, null)
})

const LEGAL = 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 0 1'
const played = (fen: string, san: string) => {
  const after = new Chess(fen)
  const move = after.move(san)
  return { after, move }
}

test('materialOffered: arzon figura ola oladigan qurbonlikgina', () => {
  const sac = '4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 16'
  const queen = played(sac, 'Qb8+')
  assert.equal(materialOffered(queen.after, queen.move), 9)
  const quiet = played(LEGAL, 'Nc3')
  assert.equal(materialOffered(quiet.after, quiet.move), 0)
  const trade = played(LEGAL, 'Qxf7#')
  assert.equal(materialOffered(trade.after, trade.move), 0)
})

test('brilliantAt: eng yaxşi qurbonlik ha, yomoni yöq', () => {
  const { move } = played('4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 16', 'Qb8+')
  const line = (cp: number, pv: string[]) => ({ lines: [{ cp, pv }] })
  const best = line(80, ['b3b8'])
  assert.equal(brilliantAt(move, 30, best, line(80, ['d7b8'])), true)
  assert.equal(brilliantAt(move, 30, line(80, ['b3e6']), line(-900, ['d7b8'])), false)
})

const OPERA =
  'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8 Rd8#'.split(
    ' ',
  )

test('candidatesOf: Morfi partiyasida farzin qurbonligi topiladi', () => {
  const found = candidatesOf({ id: 'opera', side: 'w', outcome: 'win', sans: OPERA })
  assert.ok(found.some((c) => c.san === 'Qb8+' && c.ply === 30 && c.offered === 9 && c.won))
  assert.deepEqual(
    candidatesOf({ id: 'opera', side: 'b', outcome: 'loss', sans: OPERA }).filter((c) => c.ply % 2 === 0),
    [],
  )
  assert.equal(moveAt(OPERA, 30).san, 'Qb8+')
  assert.deepEqual(candidatesOf({ id: 'x', side: 'w', outcome: 'win', sans: ['e4', 'Ke4'] }), [])
})

const wrapped = (p: Partial<WrappedData>): WrappedData => ({
  ...buildYear(many(3, {}), 'me', 2026),
  brilliant: { status: 'none' },
  ...p,
})

test('deckOf: ma’lumot yöq kartalar tuşib qoladi', () => {
  const bare = wrapped({
    rating: null,
    time: null,
    moves: null,
    tree: null,
    think: null,
    comeback: null,
    nemesis: null,
    mates: null,
    legend: null,
    style: { attack: null, speed: null, night: null },
  })
  assert.deepEqual(deckOf(bare), ['intro', 'total', 'brilliant', 'summary'])
  const some = wrapped({ style: { attack: null, speed: 40, night: null } })
  assert.ok(deckOf(some).includes('style'))
  assert.ok(deckOf(some).includes('piece'))
  assert.ok(!deckOf(some).includes('comeback'))
})

test('fit: sig‘adigan ölçam, uzun ism ikki qatorga bölinadi', () => {
  assert.equal(fit('ab', 300, 40), 40)
  assert.ok(fit('a_very_long_user_name_25c', 300, 40) < 24)
  assert.equal(fitLines('Queen’s Gambit Declined', 158, 34, 14, 6) <= 34, true)
  assert.deepEqual(fitName('short', 200, 30, 17).rows, ['short'])
  assert.deepEqual(fitName('grandmaster_of_disaster_1', 120, 30, 17).rows.join(''), 'grandmaster_of_disaster_1')
})

test('taxta: qora tomondan ağdarilganda kataklar ham ağdariladi', () => {
  assert.deepEqual(spot('a1', false), { f: 0, r: 7 })
  assert.deepEqual(spot('a1', true), { f: 7, r: 0 })
  const men = menOf('4k3/8/8/8/8/8/8/4K3 w - - 0 1', true)
  assert.deepEqual(
    men.map((m) => [m.type, m.color, m.f, m.r]),
    [
      ['k', 'b', 3, 7],
      ['k', 'w', 3, 0],
    ],
  )
})

test('USERNAME: Chess.com nomi qoidasi', () => {
  assert.ok(USERNAME.test('sardor_64'))
  assert.ok(!USERNAME.test('ab'))
  assert.ok(!USERNAME.test('исм'))
  assert.ok(!USERNAME.test('a'.repeat(26)))
})

test('zipOf: imzo, fayllar soni va nazorat yiğindisi', async () => {
  assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926)
  const zip = await zipOf([new File(['salom'], 'a.png'), new File(['dunyo!'], 'b.png')])
  const bytes = new DataView(await zip.arrayBuffer())
  assert.equal(bytes.getUint32(0, true), 0x04034b50)
  const end = bytes.byteLength - 22
  assert.equal(bytes.getUint32(end, true), 0x06054b50)
  assert.equal(bytes.getUint16(end + 10, true), 2)
  assert.equal(bytes.getUint32(bytes.getUint32(end + 16, true), true), 0x02014b50)
})

test('matnlar: hamma tilda sonlar bilan tuzilgan gaplar undefined bermaydi', () => {
  for (const t of Object.values(wrappedTexts)) {
    const counts = [0, 1, 2, 5, 21, 47, 72]
    const lines = [
      ...counts.flatMap((n) => [
        t.intro.text(n, t.num(n)),
        t.total.title(n, t.num(n)),
        t.total.hours(n),
        t.square.least('a8', n, 2027),
        t.rivals.text(n + 3, n),
        t.mates.title(n),
        t.mates.with(n, t.withPiece.q),
        t.mates.standing(n),
        t.comeback.text(t.date(3, 0), 'x', n),
        t.comeback.count(n),
        t.think.usual(t.date(3, 0), n, n),
      ]),
      ...[0, 1, 11].flatMap((m) => [
        t.rating.up('Rapid', 900, m, 1000),
        t.rating.down('Rapid', m, 900),
        t.rating.flat('Rapid', 900),
        t.date(3, m),
      ]),
      ...[0, 1, 11].map((k) => t.error.networkText(k)),
      ...[0, 6].map((d) => t.time.busiest(d, '21:00')),
      ...[true, false, null].flatMap((night) => [t.style.name(night, true), t.style.name(night, null)]),
      ...Object.values(t.legend.why).map((why) => why(21)),
      t.brilliant.mateIn(3),
      t.num(1234567),
    ]
    for (const line of lines) assert.doesNotMatch(line, /undefined|NaN/)
  }
  assert.equal(wrappedTexts.ru.games(21), 'партия')
  assert.equal(wrappedTexts.ru.games(12), 'партий')
  assert.equal(wrappedTexts.en.num(1234567), '1,234,567')
})

test('wrapped is offered from 20 to 31 December every year', () => {
  for (const year of [2026, 2027, 2028]) {
    assert.equal(wrappedShown(new Date(year, 11, 19, 23, 59, 59)), false)
    assert.equal(wrappedShown(new Date(year, 11, 20)), true)
    assert.equal(wrappedShown(new Date(year, 11, 31, 23, 59, 59)), true)
    assert.equal(wrappedShown(new Date(year + 1, 0, 1)), false)
    assert.equal(wrappedShown(new Date(year, 5, 25)), false)
    assert.equal(wrappedYear(new Date(year, 11, 20)), year)
  }
})

test('music: every note fits the loop and stays in the key of C', () => {
  const inKey = new Set([0, 2, 4, 5, 7, 9, 11])
  for (const [stem, notes] of Object.entries(NOTES)) {
    assert.ok(notes.length > 0, stem)
    for (const n of notes) {
      assert.ok(n.at >= 0 && n.at + n.steps <= BARS * STEPS, `${stem} ${n.at}`)
      assert.ok(inKey.has(n.midi % 12), `${stem} ${n.midi}`)
    }
  }
  assert.ok(DRUMS.every((d) => d.at >= 0 && d.at < BARS * STEPS))
})

test('music: each card has its own mix, and the brilliant is quiet until the reveal', () => {
  const d = wrapped({ brilliant: SAMPLE.brilliant })
  for (const id of deckOf(d)) {
    const mood = moodOf(id, d, false)
    assert.equal(mood, moodOf(id, d, false))
    for (const stem of STEMS) assert.ok(mood[stem] >= 0 && mood[stem] <= 1, `${id} ${stem}`)
  }
  assert.equal(moodOf('intro', d, false).drums, 0)
  assert.equal(moodOf('brilliant', d, true).drums, 0)
  assert.equal(moodOf('brilliant', d, false).drums, 1)
  const waiting = wrapped({ brilliant: { status: 'searching', checked: 0, total: 1 } })
  assert.equal(moodOf('brilliant', waiting, false).drums, 0)
})
