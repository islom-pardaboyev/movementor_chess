import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { notFoundHtml, PAGES, pageHtml, sitemap } from '../server/vite-seo.ts'
import { en } from '../src/i18n/en.ts'
import { initialLang } from '../src/i18n/urls.ts'

const html = readFileSync('index.html', 'utf8')
const site = 'https://movementor.uz'

test('har ochiq sahifa o‘z sarlavhasi, tili va canonical bilan', () => {
  const page = pageHtml(
    html,
    PAGES.find((p) => p.path === '/en')!,
    site,
  )
  assert.ok(page.includes(`<title>${en.ui.seo.home[0]}</title>`))
  assert.ok(page.includes('<html lang="en" '))
  assert.ok(page.includes(`<link rel="canonical" href="${site}/en" />`))
  assert.ok(page.includes(`hreflang="x-default" href="${site}/"`))
  assert.ok(!page.includes('partiyalaringizni'), 'o‘zbekcha matn qolmasin')
  const privacy = pageHtml(
    html,
    PAGES.find((p) => p.path === '/privacy')!,
    site,
  )
  assert.ok(privacy.includes('Maxfiylik siyosati'))
  assert.ok(!privacy.includes('hreflang'))
})

test('sitemap faqat ochiq sahifalarni beradi', () => {
  const xml = sitemap(site)
  assert.equal(xml.match(/<loc>/g)!.length, PAGES.length)
  assert.ok(!/train|games|auth/.test(xml))
})

test('til: manzil, saqlangan tanlov, keyin brauzer', () => {
  assert.equal(initialLang('/ru', 'en', 'en-US'), 'ru')
  assert.equal(initialLang('/', 'en', 'uz'), 'en')
  assert.equal(initialLang('/', null, 'en-US'), 'uz')
  assert.equal(initialLang('/games', null, 'en-US'), 'en')
})

test('404 sahifa indekslanmaydi', () => {
  const page = notFoundHtml(html)
  assert.ok(page.includes('<meta name="robots" content="noindex" />'))
  assert.ok(!page.includes('index, follow'))
})

test('index.html va uz matnlari bir xil (aks holda /en, /ru ga o‘zbekcha qoladi)', async () => {
  const { uz } = await import('../src/i18n/uz.ts')
  for (const line of uz.ui.seo.home) assert.ok(html.includes(line!), line)
})

test('ilovaning har bir bo‘limi Vercel rewrite’larida bor', () => {
  const app = readFileSync('src/App.tsx', 'utf8')
  const { rewrites } = JSON.parse(readFileSync('vercel.json', 'utf8')) as { rewrites: { source: string }[] }
  const covered = rewrites.map((r) => new RegExp(`^${r.source}$`))
  for (const [, path] of app.matchAll(/<Route path="([^"]+)"/g)) {
    if (path === '*' || path === '/' || path!.startsWith('/practice')) continue
    const url = path!.replace(/\/:\w+\?|\/\*/g, '').replace(/:\w+/g, 'x')
    assert.ok(
      covered.some((r) => r.test(url)),
      url,
    )
  }
})

test('brauzer sahifani tarjima qilmaydi: tarjimon DOM ni o‘zgartirsa React qulaydi', () => {
  for (const path of ['/', '/en', '/ru']) {
    const page = pageHtml(
      html,
      PAGES.find((p) => p.path === path)!,
      site,
    )
    assert.match(page, /<html lang="(uz|en|ru)" translate="no">/)
    assert.ok(page.includes('<meta name="google" content="notranslate" />'))
  }
})
