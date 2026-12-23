import assert from 'node:assert/strict'
import test from 'node:test'
import {
  cleanPage,
  filterFeedback,
  hasUnread,
  latestUnread,
  MAX_NEW_PER_DAY,
  MAX_TEXT,
  moodShares,
  nextLimit,
  parseFeedback,
  parseReply,
  sortThreads,
  summarize,
  unreadCount,
} from '../shared/feedback/rules.ts'
import type { FeedbackItem, Message } from '../shared/feedback/types.ts'

const base = {
  kind: 'suggestion',
  mood: 'pos',
  text: '  Yaxshi bo‘lardi  ',
  page: '/games',
  lang: 'uz',
  replyEmail: null,
}

test('oddiy fikr tozalanadi va qabul qilinadi', () => {
  assert.deepEqual(parseFeedback(base), { ...base, text: 'Yaxshi bo‘lardi' })
})

test('kayfiyat majburiy va faqat pos/neu/neg; "rating" turi yo`q', () => {
  assert.equal(parseFeedback({ ...base, mood: undefined }), null)
  assert.equal(parseFeedback({ ...base, mood: 'good' }), null)
  assert.equal(parseFeedback({ ...base, kind: 'rating' }), null)
  for (const mood of ['pos', 'neu', 'neg']) assert.ok(parseFeedback({ ...base, mood }))
})

test('matn: kamida 3, ko`pi bilan 1000 belgi (bo`sh joysiz)', () => {
  assert.equal(parseFeedback({ ...base, text: '   ' }), null)
  assert.equal(parseFeedback({ ...base, text: ' ab ' }), null)
  assert.ok(parseFeedback({ ...base, text: 'abc' }))
  assert.ok(parseFeedback({ ...base, text: 'x'.repeat(MAX_TEXT) }))
  assert.equal(parseFeedback({ ...base, text: 'x'.repeat(MAX_TEXT + 1) }), null)
})

test('javob emaili: tahrirlangan, kichik harfga o`tkaziladi va tekshiriladi', () => {
  assert.equal(parseFeedback({ ...base, replyEmail: '  Ali@Example.COM ' })?.replyEmail, 'ali@example.com')
  assert.equal(parseFeedback({ ...base, replyEmail: undefined })?.replyEmail, null)
  assert.equal(parseFeedback({ ...base, replyEmail: 'ali' }), null)
  assert.equal(parseFeedback({ ...base, replyEmail: 5 }), null)
})

test('yaroqsiz maydonlar rad etiladi', () => {
  assert.equal(parseFeedback(null), null)
  assert.equal(parseFeedback('x'), null)
  assert.equal(parseFeedback({ ...base, kind: 'spam' }), null)
  assert.equal(parseFeedback({ ...base, lang: 'de' }), null)
  assert.equal(parseFeedback({ ...base, page: 'games' }), null)
})

test('javob so`rovi: id va matn tekshiriladi', () => {
  assert.deepEqual(parseReply({ id: 'abc', text: ' Rahmat ' }), { id: 'abc', text: 'Rahmat' })
  assert.equal(parseReply({ id: '', text: 'Rahmat' }), null)
  assert.equal(parseReply({ id: 'a/b', text: 'Rahmat' }), null)
  assert.equal(parseReply({ id: 'abc', text: 'ok' }), null)
  assert.equal(parseReply(null), null)
})

test('sahifa manzilidan söroq va partiya identifikatori olib tashlanadi', () => {
  assert.equal(cleanPage('/review/abc123?x=1#y'), '/review/:id')
  assert.equal(cleanPage('/review/abc123/setup'), '/review/:id/setup')
  assert.equal(cleanPage('/train?set=2'), '/train')
  assert.equal(cleanPage('https://evil.com'), null)
  assert.equal(cleanPage(5), null)
})

test('kunlik limit: fikr va javob bir hisobda, har birining o`z chegarasi bor', () => {
  assert.deepEqual(nextLimit(undefined, '2026-12-21', MAX_NEW_PER_DAY), { day: '2026-12-21', count: 1 })
  assert.equal(nextLimit({ day: '2026-12-21', count: MAX_NEW_PER_DAY }, '2026-12-21', MAX_NEW_PER_DAY), null)
  assert.deepEqual(nextLimit({ day: '2026-12-21', count: MAX_NEW_PER_DAY }, '2026-12-21', 40), {
    day: '2026-12-21',
    count: MAX_NEW_PER_DAY + 1,
  })
  assert.deepEqual(nextLimit({ day: '2026-12-20', count: 99 }, '2026-12-21', MAX_NEW_PER_DAY), {
    day: '2026-12-21',
    count: 1,
  })
})

const msg = (from: Message['from'], at: number, text = from): Message => ({ from, at, text })

test('o`qilmagan: faqat o`qilgandan keyingi admin xabarlari', () => {
  const m = [msg('user', 10), msg('admin', 20, 'A'), msg('user', 30), msg('admin', 40, 'B')]
  assert.equal(hasUnread(m, 0), true)
  assert.equal(hasUnread(m, 40), false)
  assert.equal(hasUnread([msg('user', 10), msg('user', 20)], 0), false)
  assert.equal(latestUnread(m, 25)?.text, 'B')
  assert.equal(latestUnread(m, 40), null)
})

test('suhbatlar eng yangi xabar bo`yicha tartiblanadi, o`qilmaganlar sanaladi', () => {
  const a = { id: 'a', unread: false, messages: [msg('user', 1)] }
  const b = { id: 'b', unread: true, messages: [msg('user', 1), msg('admin', 9)] }
  assert.deepEqual(
    sortThreads([a, b]).map((t) => t.id),
    ['b', 'a'],
  )
  assert.equal(unreadCount([a, b]), 1)
})

const item = (
  id: string,
  kind: FeedbackItem['kind'],
  mood: FeedbackItem['mood'],
  status: FeedbackItem['status'],
  createdAt: number,
): FeedbackItem => ({
  id,
  kind,
  mood,
  status,
  createdAt,
  page: '/',
  lang: 'uz',
  replyTo: null,
  user: 'User 0000',
  messages: [msg('user', createdAt)],
})
const items = [
  item('a', 'bug', 'neg', 'new', 1),
  item('b', 'praise', 'pos', 'seen', 3),
  item('c', 'suggestion', 'pos', 'new', 2),
  item('d', 'praise', 'neu', 'seen', 4),
]

test('xulosa: jami, yangi, kayfiyat, turlar', () => {
  const s = summarize(items)
  assert.equal(s.total, 4)
  assert.equal(s.new, 2)
  assert.deepEqual(s.moods, { pos: 2, neu: 1, neg: 1 })
  assert.deepEqual(s.kinds, { suggestion: 1, bug: 1, praise: 2, other: 0 })
})

test('kayfiyat foizlari: yig`indisi 100, bo`sh bo`lsa 0', () => {
  assert.deepEqual(moodShares({ pos: 2, neu: 1, neg: 1 }), { pos: 50, neg: 25, neu: 25 })
  const odd = moodShares({ pos: 1, neu: 1, neg: 1 })
  assert.equal(odd.pos + odd.neu + odd.neg, 100)
  assert.deepEqual(moodShares({ pos: 0, neu: 0, neg: 0 }), { pos: 0, neu: 0, neg: 0 })
})

test('filtr va tartib: yangisi avval', () => {
  assert.deepEqual(
    filterFeedback(items, { kind: 'all', status: 'all' }).map((i) => i.id),
    ['d', 'b', 'c', 'a'],
  )
  assert.deepEqual(
    filterFeedback(items, { kind: 'praise', status: 'seen' }).map((i) => i.id),
    ['d', 'b'],
  )
  assert.deepEqual(
    filterFeedback(items, { kind: 'all', status: 'new' }).map((i) => i.id),
    ['c', 'a'],
  )
})

import { adminReply, markRead, MAX_MESSAGES, userReply } from '../shared/feedback/rules.ts'
import type { FeedbackDoc } from '../shared/feedback/types.ts'

const doc = (messages: Message[] = [msg('user', 1)]): FeedbackDoc => ({
  uid: 'u1',
  kind: 'bug',
  mood: 'neg',
  page: '/review',
  lang: 'uz',
  replyTo: null,
  status: 'new',
  createdAt: 1,
  messages,
  userReadAt: 1,
})

test('boshqaning suhbatiga yozib ham, o`qilgan qilib ham bo`lmaydi', () => {
  assert.deepEqual(userReply(doc(), 'u2', 'salom!', 5), { ok: false, error: 'not-found' })
  assert.deepEqual(userReply(undefined, 'u1', 'salom!', 5), { ok: false, error: 'not-found' })
  assert.deepEqual(markRead(doc(), 'u2', 5), { ok: false, error: 'not-found' })
})

test('foydalanuvchi javobi: xabar qo`shiladi, fikr yana "new", o`qilgan hisoblanadi', () => {
  const answered = adminReply({ ...doc(), status: 'seen' }, 'Javob', 10)
  assert.ok(answered.ok)
  const r = userReply(answered.doc, 'u1', 'Rahmat', 20)
  assert.ok(r.ok)
  assert.equal(r.doc.status, 'new')
  assert.equal(r.doc.userReadAt, 20)
})

test('admin javobi: fikr "seen" bo`ladi va foydalanuvchida o`qilmagan chiqadi', () => {
  const r = adminReply(doc(), 'Salom', 10)
  assert.ok(r.ok)
  assert.equal(r.doc.status, 'seen')
  assert.equal(hasUnread(r.doc.messages, r.doc.userReadAt), true)
  const read = markRead(r.doc, 'u1', 11)
  assert.ok(read.ok)
  assert.equal(hasUnread(read.doc.messages, read.doc.userReadAt), false)
  assert.deepEqual(adminReply(undefined, 'Salom', 10), { ok: false, error: 'not-found' })
})

test('suhbat to`lsa xabar qo`shilmaydi', () => {
  const full = doc(Array.from({ length: MAX_MESSAGES }, (_, i) => msg('user', i)))
  assert.deepEqual(userReply(full, 'u1', 'yana', 99), { ok: false, error: 'full' })
  assert.deepEqual(adminReply(full, 'yana', 99), { ok: false, error: 'full' })
})

test('o`qilmagan javob bo`lmasa "o`qildi" hujjatni o`zgartirmaydi', () => {
  const same = doc()
  const r = markRead(same, 'u1', 500)
  assert.ok(r.ok)
  assert.equal(r.doc, same)
})
