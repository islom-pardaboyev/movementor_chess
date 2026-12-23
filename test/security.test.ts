import assert from 'node:assert/strict'
import { generateKeyPairSync } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import test, { after, before } from 'node:test'
import { safeNext } from '../src/lib/safe-next.ts'

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')
const ROOT = new URL('../', import.meta.url).pathname

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(join(ROOT, dir))) {
    const rel = `${dir}/${name}`
    if (statSync(join(ROOT, rel)).isDirectory()) walk(rel, out)
    else out.push(rel)
  }
  return out
}

const handlers = readdirSync(join(ROOT, 'api')).filter((f) => f.endsWith('.ts'))

function methods(source: string): Record<string, string> {
  const parts = source.split(/^export (?:async )?function (GET|POST|PUT|PATCH|DELETE)\b/m)
  const out: Record<string, string> = {}
  for (let i = 1; i < parts.length; i += 2) out[parts[i]!] = parts[i + 1]!
  return out
}

test('har bir yozuvchi API (POST/DELETE) kirgan foydalanuvchini talab qiladi', () => {
  const guard = /requireAdmin|adminAccount|accountOf|uidOf/
  for (const file of handlers) {
    for (const [method, body] of Object.entries(methods(read(`api/${file}`)))) {
      if (method === 'GET' && !file.startsWith('admin') && !['messages.ts'].includes(file)) continue
      if (file === 'password-reset.ts') continue
      assert.match(body, guard, `api/${file} ${method}: autentifikatsiya tekshiruvi yo'q`)
    }
  }
})

test("admin API'lari ikkala bosqichni talab qiladi (requireAdmin yoki adminAccount)", () => {
  for (const file of handlers.filter((f) => f.startsWith('admin'))) {
    for (const [method, body] of Object.entries(methods(read(`api/${file}`)))) {
      assert.match(body, /requireAdmin|adminAccount/, `api/${file} ${method}: admin tekshiruvi yo'q`)
    }
  }
})

test("yozuvchi so'rovlarda o'chirilgan/bloklangan akkaunt rad etiladi (strict)", () => {
  for (const file of ['feedback.ts', 'streak.ts', 'messages.ts']) {
    const post = methods(read(`api/${file}`)).POST
    assert.ok(post, `${file} POST yo'q`)
    assert.match(post, /accountOf\(request, true\)/, `api/${file} POST: strict tekshiruv yo'q`)
  }
  assert.match(read('server/admin-auth.ts'), /accountOf\(request, true\)/)
})

test("admin cookie: HttpOnly, Secure, SameSite=Strict va /api yo'li bilan cheklangan", () => {
  const src = read('server/admin-auth.ts')
  for (const flag of ['HttpOnly', 'Secure', 'SameSite=Strict', 'Path=/api']) assert.ok(src.includes(flag), flag)
})

test('maxfiy kalitlar brauzer kodiga tushmaydi', () => {
  const secrets = /FIREBASE_SERVICE_ACCOUNT|ADMIN_PASSWORD|ADMIN_USER|PASS_SECRET|ADMIN_EMAILS|private_key/
  for (const file of walk('src').filter((f) => /\.(ts|tsx|css)$/.test(f))) {
    const text = read(file)
    assert.doesNotMatch(text, secrets, `${file}: maxfiy nom brauzer kodida`)
    const serverImports = [...text.matchAll(/from ['"](?:\.\.\/)+((?:server|api)\/[^'"]+)['"]/g)].map((m) => m[1])
    assert.deepEqual(
      serverImports.filter((p) => p !== 'server/firebase-config.ts'),
      [],
      `${file}: src/ serverni import qilmasin`,
    )
  }
  const exampleVars = read('.env.example')
    .split('\n')
    .map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=/)?.[1])
    .filter(Boolean)
  for (const name of exampleVars) assert.doesNotMatch(name!, /^VITE_/, `${name}: VITE_ bilan boshlanmasin`)
})

test('.env fayllari git va Vercel yuklashidan chiqarilgan', () => {
  for (const f of ['.gitignore', '.vercelignore']) assert.match(read(f), /^\.env\*?$|^\*\.local$/m, f)
  assert.match(read('.gitignore'), /\*\.local/)
  assert.match(read('.vercelignore'), /\.env\*/)
})

test("yig'ilgan dist ichida sir yo'q va source map chiqmagan", { skip: !existsSync(join(ROOT, 'dist')) }, () => {
  const files = walk('dist')
  assert.deepEqual(
    files.filter((f) => f.endsWith('.map')),
    [],
    'source map ommaviy',
  )
  for (const file of files.filter((f) => /\.(js|html|json|webmanifest|txt)$/.test(f) && !f.includes('/engine/'))) {
    assert.doesNotMatch(
      read(file),
      /BEGIN PRIVATE KEY|FIREBASE_SERVICE_ACCOUNT|ADMIN_PASSWORD|PASS_SECRET|firebase-adminsdk/,
      file,
    )
  }
})

test("Firestore qoidalari: hammasi yopiq, ochiq faqat site/public o'qish", () => {
  const rules = read('firestore.rules')
  assert.match(
    rules,
    /match \/\{document=\*\*\} \{ allow read, write: if false; \}/,
    'oxirgi "hammasini yop" qoidasi yo\'q',
  )
  const allows = rules.split('\n').filter((l) => /\ballow\b/.test(l))
  for (const line of allows) {
    const ok =
      line.includes('request.auth.uid == uid') ||
      line.includes('if false') ||
      /match \/site\/public \{ allow read: if true; allow write: if false; \}/.test(line)
    assert.ok(ok, `qoida egalik tekshirmaydi: ${line.trim()}`)
  }
  assert.doesNotMatch(rules, /allow (?:write|create|update|delete)[^;\n]*if true/, 'hamma uchun ochiq yozuv')
  assert.doesNotMatch(rules, /match \/users\/\{uid\} \{/)
})

test('HTTP sarlavhalari: HSTS, nosniff, ramka taqiqi va majburiy CSP', () => {
  const config = JSON.parse(read('vercel.json')) as {
    headers: { source: string; headers: { key: string; value: string }[] }[]
    rewrites: { source: string }[]
  }
  const all = config.headers.find((h) => h.source === '/(.*)')!.headers
  const get = (key: string) => all.find((h) => h.key === key)?.value ?? ''
  assert.match(get('Strict-Transport-Security'), /max-age=\d{7,}/)
  assert.equal(get('X-Content-Type-Options'), 'nosniff')
  assert.equal(get('X-Frame-Options'), 'DENY')
  const csp = get('Content-Security-Policy')
  for (const d of ["object-src 'none'", "base-uri 'self'", "frame-ancestors 'none'", "form-action 'self'"])
    assert.ok(csp.includes(d), `CSP: ${d}`)
  assert.doesNotMatch(csp, /'unsafe-eval'|script-src[^;]*'unsafe-inline'|script-src[^;]*\*/)
  for (const r of config.rewrites) {
    assert.match(r.source, /^\/([a-z]+|\([a-z|]+\)\(\/\.\*\)\?)$/, r.source)
    assert.doesNotMatch(r.source, /api/)
  }
})

test("safeNext: faqat sayt ichidagi yo'l, open redirect yo'q", () => {
  assert.equal(safeNext('/games'), '/games')
  assert.equal(safeNext('/review/abc?x=1'), '/review/abc?x=1')
  for (const bad of [
    null,
    '',
    'https://evil.com',
    '//evil.com',
    '/\\evil.com',
    '/\\/evil.com',
    'javascript:alert(1)',
    'evil.com',
    '/ok\n//evil.com',
    '/a\tb',
  ])
    assert.equal(safeNext(bad), '/games', String(bad))
})

function fakeServiceAccount(): string {
  const { privateKey } = generateKeyPairSync('rsa', {
    modulusLength: 2048,
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    publicKeyEncoding: { type: 'spki', format: 'pem' },
  })
  return JSON.stringify({
    type: 'service_account',
    project_id: 'sec-test',
    private_key_id: 'x',
    private_key: privateKey,
    client_email: 'sec-test@sec-test.iam.gserviceaccount.com',
    client_id: '1',
  })
}

type Handler = (r: Request) => Promise<Response>
const modules: Record<string, Record<string, Handler>> = {}

before(async () => {
  process.env.FIREBASE_SERVICE_ACCOUNT = fakeServiceAccount()
  process.env.ADMIN_EMAILS = 'admin@example.com'
  process.env.ADMIN_USER = 'sec-admin'
  process.env.ADMIN_PASSWORD = 'sec-password-0123456789'
  process.env.PASS_SECRET = 'sec-secret-0123456789-abcdefghij'
  for (const name of [
    'admin',
    'admin-drills',
    'admin-feedback',
    'admin-login',
    'feedback',
    'login',
    'messages',
    'streak',
  ])
    modules[name] = (await import(`../api/${name}.ts`)) as Record<string, Handler>
})

after(async () => {
  const { getApps } = await import('firebase-admin/app')
  const { deleteApp } = await import('firebase-admin/app')
  await Promise.all(getApps().map((a) => deleteApp(a)))
})

const noneAlg = `${Buffer.from('{"alg":"none","typ":"JWT"}').toString('base64url')}.${Buffer.from(
  '{"uid":"admin","email":"admin@example.com","email_verified":true,"admin":true}',
).toString('base64url')}.`

const BAD_AUTH: Record<string, Record<string, string>> = {
  tokensiz: {},
  "bo'sh Bearer": { authorization: 'Bearer ' },
  'axlat token': { authorization: 'Bearer abc' },
  'Basic sxema': { authorization: 'Basic YWRtaW46YWRtaW4=' },
  'alg=none soxta token': { authorization: `Bearer ${noneAlg}` },
  'soxta admin cookie': { cookie: 'etyud_admin=9999999999999.AAAA' },
}

for (const [label, headers] of Object.entries(BAD_AUTH)) {
  test(`hujum (${label}): yozuvchi va admin API'lari 401 qaytaradi`, async () => {
    const calls: [string, string, unknown?][] = [
      ['admin', 'GET'],
      ['admin', 'POST', { action: 'maintenance', on: true, until: null }],
      ['admin', 'POST', { action: 'allow', email: 'attacker@example.com' }],
      ['admin-drills', 'GET'],
      ['admin-drills', 'POST', { action: 'remove', id: 'x' }],
      ['admin-feedback', 'GET'],
      ['admin-feedback', 'POST', { action: 'remove', id: 'x' }],
      ['admin-login', 'GET'],
      ['admin-login', 'POST', { login: 'sec-admin', password: 'sec-password-0123456789' }],
      ['admin-login', 'DELETE'],
      ['feedback', 'POST', { kind: 'idea', mood: 'pos', text: 'salom', page: '/', lang: 'uz', replyEmail: null }],
      ['login', 'POST', { device: '0123456789abcdef', lang: 'uz' }],
      ['messages', 'GET'],
      ['messages', 'POST', { action: 'read', id: 'x' }],
      ['streak', 'POST', { day: '2026-12-21' }],
      ['streak', 'DELETE'],
    ]
    for (const [name, method, body] of calls) {
      const handler = modules[name]![method]
      assert.ok(handler, `${name} ${method} yo'q`)
      const res = await handler(
        new Request(`http://localhost/api/${name}`, {
          method,
          headers: { 'content-type': 'application/json', ...headers },
          body: body === undefined ? undefined : JSON.stringify(body),
        }),
      )
      assert.equal(res.status, 401, `${name} ${method} → ${res.status}`)
      assert.equal(res.headers.get('cache-control'), 'no-store')
      assert.equal(res.headers.get('set-cookie'), null, `${name} ${method}: cookie berildi`)
    }
  })
}
