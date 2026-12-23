import assert from 'node:assert/strict'
import { test } from 'node:test'
import { codeMail, deviceMail, welcomeMail } from '../server/mail-templates.ts'
import {
  checkCode,
  CODE_TTL_MS,
  deviceLabel,
  isDeviceId,
  LIMITS,
  loginDecision,
  MAX_ATTEMPTS,
  MAX_DEVICES,
  parseReset,
  takeQuota,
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

test('kiriş: yangi hisobga xuş kelibsiz, yangi qurilmaga ogohlantiriş', () => {
  assert.equal(loginDecision(undefined, 'a', NOW - 1000, NOW, NOW).notice, 'welcome')
  assert.equal(loginDecision(undefined, 'a', 0, NOW, NOW).notice, null)
  assert.equal(loginDecision({ devices: ['a'] }, 'a', 0, NOW, NOW).notice, null)
  assert.equal(loginDecision({ devices: ['a'] }, 'b', 0, NOW, NOW).notice, 'new-device')
  const old = loginDecision({ devices: ['a'] }, 'b', 0, NOW - 3_600_000, NOW)
  assert.deepEqual(old, { notice: null, next: { devices: ['a', 'b'] } })
  const full = { devices: Array.from({ length: MAX_DEVICES }, (_, i) => `d${i}`) }
  assert.equal(loginDecision(full, 'new', 0, NOW, NOW).next!.devices.length, MAX_DEVICES)
})

test('qurilma nomi va ID', () => {
  assert.equal(
    deviceLabel('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Version/18.0 Safari/604.1'),
    'iPhone · Safari',
  )
  assert.equal(deviceLabel('Mozilla/5.0 (Windows NT 10.0) Chrome/130.0 Safari/537.36 Edg/130.0'), 'Windows · Edge')
  assert.equal(deviceLabel(''), '—')
  assert.ok(isDeviceId(crypto.randomUUID()))
  assert.ok(!isDeviceId('qisqa'))
})

test('xatlar: kod matnda bor, foydalanuvçi qiymatlari HTML sifatida o‘tmaydi', () => {
  const site = 'https://movementor.uz'
  assert.match(codeMail('uz', site, '482913').html, /482 913/)
  assert.match(codeMail('en', site, '482913').text, /482913/)
  assert.doesNotMatch(welcomeMail('ru', site, '<img src=x>').html, /<img src=x>/)
  const mail = deviceMail('uz', site, { email: 'a@b.uz', device: '<b>', place: '', time: 't', google: true })
  assert.doesNotMatch(mail.html, /<b><\/td>/)
  assert.doesNotMatch(mail.text, /Taxminiy joy/)
  assert.match(mail.html, /auth\?mode=reset/)
})

test('limitlar: kunlik xatlar pochta kvotasidan oshmaydi', () => {
  assert.ok(LIMITS.allCodes.perDay + LIMITS.allLogins.perDay <= 100)
  let quota
  for (let i = 0; i < LIMITS.account.perDay; i++) quota = takeQuota(quota, NOW, LIMITS.account)!
  assert.equal(takeQuota(quota, NOW, LIMITS.account), null)
})

test('pochta sozlanmagan bo‘lsa yopiq, sayt manzili https bilan', async () => {
  const { canSendMail, siteOrigin } = await import('../server/mail.ts')
  delete process.env.RESEND_API_KEY
  delete process.env.MAIL_LOG
  assert.equal(canSendMail(), false)
  process.env.SITE_URL = 'movementor.uz/'
  assert.equal(siteOrigin(), 'https://movementor.uz')
})
