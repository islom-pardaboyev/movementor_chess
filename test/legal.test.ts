import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MIN_AGE } from '../src/features/legal/config.ts'
import { legalEn } from '../src/i18n/legal/en.ts'
import { legalRu } from '../src/i18n/legal/ru.ts'
import { legalUz } from '../src/i18n/legal/uz.ts'

const LANGS = { uz: legalUz, en: legalEn, ru: legalRu }
const DOCS = ['privacy', 'terms', 'cookies'] as const
const HIDDEN = /firebase|firestore|vercel|react|typescript|vite|indexeddb|localstorage|service worker/i
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/

const textOf = (doc: (typeof legalUz)[(typeof DOCS)[number]]) =>
  [doc.title, doc.intro, ...doc.sections.flatMap((s) => [s.h, ...s.p])].join('\n')

test("uch tilda bo'lim va xatboshilar soni bir xil", () => {
  for (const doc of DOCS) {
    const shape = (l: typeof legalUz) => l[doc].sections.map((s) => s.p.length)
    assert.deepEqual(shape(legalEn), shape(legalUz), `${doc}: en`)
    assert.deepEqual(shape(legalRu), shape(legalUz), `${doc}: ru`)
  }
})

test("matnlarda texnologiya nomi va pochta manzili yo'q", () => {
  for (const [lang, legal] of Object.entries(LANGS))
    for (const doc of DOCS) {
      const text = textOf(legal[doc])
      assert.doesNotMatch(text, HIDDEN, `${lang}/${doc}`)
      assert.doesNotMatch(text, EMAIL, `${lang}/${doc}`)
    }
})

test('maxfiylik va shartlarda eng kichik yosh aytilgan', () => {
  for (const [lang, legal] of Object.entries(LANGS))
    for (const doc of ['privacy', 'terms'] as const)
      assert.ok(textOf(legal[doc]).includes(String(MIN_AGE)), `${lang}/${doc}`)
})

test("GPL talabi: Stockfish va cburnett manbasi ko'rsatilgan", () => {
  for (const [lang, legal] of Object.entries(LANGS)) {
    const text = textOf(legal.terms)
    assert.match(text, /official-stockfish\/Stockfish/, lang)
    assert.match(text, /cburnett/, lang)
  }
})
