import assert from 'node:assert/strict'
import test from 'node:test'
import {
  applyNews,
  cleanLink,
  droppedImages,
  isWebp,
  MAX_IMAGE_BYTES,
  MAX_NEWS,
  newsForCard,
  parseDraft,
  parseNewsAction,
  unreadNews,
} from '../shared/news/rules.ts'
import type { NewsItem } from '../shared/news/types.ts'

const all = (s: string) => ({ uz: s, en: s, ru: s })
const draft = { title: all('Sarlavha'), text: all('Matn'), important: false, link: null, image: null }
const item = (id: string, at: number, important = false): NewsItem => ({ ...draft, id, at, important })

test('uçala til majburiy', () => {
  assert.deepEqual(parseDraft(draft), draft)
  assert.equal(parseDraft({ ...draft, title: { uz: 'a', en: 'b', ru: '  ' } }), null)
  assert.equal(parseDraft({ ...draft, text: { uz: 'a', en: 'b' } }), null)
})

test('havola: faqat ichki yöl yoki https', () => {
  assert.equal(cleanLink('  '), null)
  assert.equal(cleanLink('/train'), '/train')
  assert.equal(cleanLink('https://t.me/bot'), 'https://t.me/bot')
  for (const bad of ['//evil.com', '/\\evil.com', 'javascript:alert(1)', 'http://a.uz', 'https://', 't.me/bot'])
    assert.equal(cleanLink(bad), undefined, bad)
  assert.equal(parseDraft({ ...draft, link: 'javascript:alert(1)' }), null)
})

test('amallar', () => {
  assert.equal(parseNewsAction({ action: 'remove' }), null)
  assert.equal(parseNewsAction({ action: 'update', draft }), null)
  const created = applyNews([item('a', 1)], { action: 'create', draft }, 5, 'b')!
  assert.deepEqual(
    created.map((i) => [i.id, i.at]),
    [
      ['b', 5],
      ['a', 1],
    ],
  )
  const edited = applyNews(created, { action: 'update', id: 'a', draft }, 9, 'x')!
  assert.equal(edited[1]!.at, 1)
  assert.equal(applyNews(created, { action: 'update', id: 'yoq', draft }, 9, 'x'), null)
  assert.equal(applyNews(created, { action: 'remove', id: 'b' }, 9, 'x')!.length, 1)
  const many = Array.from({ length: MAX_NEWS }, (_, i) => item(String(i), i))
  assert.equal(applyNews(many, { action: 'create', draft }, 99, 'n')!.length, MAX_NEWS)
})

test('öqilmagan va kartoçka', () => {
  const list = [item('c', 30), item('b', 20, true), item('a', 10, true)]
  assert.equal(unreadNews(list, 10), 2)
  assert.equal(unreadNews(list, 30), 0)
  assert.equal(newsForCard(list, 0)!.id, 'b')
  assert.equal(newsForCard(list, 20), null)
})

test('rasm: faqat WebP, özimizning id', () => {
  const webp = new Uint8Array(20)
  webp.set([...'RIFF'].map((c) => c.charCodeAt(0)))
  webp.set(
    [...'WEBP'].map((c) => c.charCodeAt(0)),
    8,
  )
  assert.equal(isWebp(webp), true)
  assert.equal(isWebp(new Uint8Array(20)), false)
  const big = new Uint8Array(MAX_IMAGE_BYTES + 1)
  big.set(webp)
  assert.equal(isWebp(big), false)
  assert.equal(parseDraft({ ...draft, image: 'https://evil.com/a.png' }), null)
  const id = '12345678-1234-1234-1234-123456789012'
  assert.equal(parseDraft({ ...draft, image: id })!.image, id)
  assert.deepEqual(droppedImages([{ ...item('a', 1), image: id }], []), [id])
  assert.deepEqual(droppedImages([{ ...item('a', 1), image: id }], [{ ...item('a', 1), image: id }]), [])
})
