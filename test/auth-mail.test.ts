import assert from 'node:assert/strict'
import { test } from 'node:test'
import { codeMail, welcomeMail } from '../server/mail-templates.ts'
import {
  checkCode,
  CODE_TTL_MS,
  LIMITS,
  MAX_ATTEMPTS,
  parseReset,
  takeQuota,
  welcomeNotice,
} from '../shared/auth-mail/rules.ts'

const NOW = Date.UTC(2026, 11, 22, 10)

test('so‘rov: email kichik harfga keltiriladi, yaroqsiz kirish rad etiladi', () => {
  assert.deepEqual(parseReset({ action: 'code', email: ' A@B.uz ', lang: 'xx' }), {
    action: 'code',
    email: 'a@b.uz',
    lang: 'uz',
  })
  for (const bad of [
    null,
    {},
    { action: 'code', email: 'a@b' },
    { action: 'reset', email: 'a@b.uz', code: '12345', password: 'x' },
    { action: 'reset', email: 'a@b.uz', code: 123456, password: 'x' },
  ])
    assert.equal(parseReset(bad), null, JSON.stringify(bad))
})

test('limit: kunlik çegara va ikki so‘rov orasidagi tanaffus', () => {
  const limit = { perDay: 2, gapMs: 60_000 }
  const first = takeQuota(undefined, NOW, limit)!
  assert.equal(takeQuota(first, NOW + 1000, limit), null)
  const second = takeQuota(first, NOW + 61_000, limit)!
  assert.equal(second.count, 2)
  assert.equal(takeQuota(second, NOW + 200_000, limit), null)
  assert.equal(takeQuota(second, NOW + 86_400_000, limit)!.count, 1)
})

test('kod: bir marta, muddatli, urinişlar çeklangan', () => {
  const doc = { hash: 'h', expiresAt: NOW + CODE_TTL_MS, attempts: 0 }
  assert.deepEqual(checkCode(doc, true, NOW), { ok: true, next: null })
  assert.equal(checkCode(doc, true, NOW + CODE_TTL_MS).ok, false)
  assert.equal(checkCode(undefined, true, NOW).ok, false)
  assert.equal(checkCode(doc, false, NOW).next!.attempts, 1)
  assert.equal(checkCode({ ...doc, attempts: MAX_ATTEMPTS - 1 }, false, NOW).next, null)
})

test('kiriş: xush kelibsiz xati faqat yangi hisobga va bir marta', () => {
  assert.equal(welcomeNotice(false, NOW - 1000, NOW), 'welcome')
  assert.equal(welcomeNotice(false, 0, NOW), null)
  assert.equal(welcomeNotice(true, NOW - 1000, NOW), null)
})

test('xatlar: kod matnda bor, foydalanuvçi qiymatlari HTML sifatida o‘tmaydi', () => {
  const site = 'https://movementor.uz'
  assert.match(codeMail('uz', site, '482913').html, /482 913/)
  assert.match(codeMail('en', site, '482913').text, /482913/)
  assert.doesNotMatch(welcomeMail('ru', site, '<img src=x>').html, /<img src=x>/)
})

test('limitlar: kunlik xatlar pochta kvotasidan oshmaydi', () => {
  assert.ok(LIMITS.allCodes.perDay + LIMITS.allWelcomes.perDay <= 100)
  let quota
  for (let i = 0; i < LIMITS.allWelcomes.perDay; i++) quota = takeQuota(quota, NOW, LIMITS.allWelcomes)!
  assert.equal(takeQuota(quota, NOW, LIMITS.allWelcomes), null)
})

test('pochta sozlanmagan bo‘lsa yopiq, sayt manzili https bilan', async () => {
  const { canSendMail, siteOrigin } = await import('../server/mail.ts')
  delete process.env.RESEND_API_KEY
  delete process.env.MAIL_LOG
  assert.equal(canSendMail(), false)
  process.env.SITE_URL = 'movementor.uz/'
  assert.equal(siteOrigin(), 'https://movementor.uz')
})
