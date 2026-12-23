import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import {
  APPEARANCE_KEY,
  PAGE_COLOR,
  parseAppearance,
  resolveAppearance,
  storeAppearance,
} from '../src/features/appearance/rules.ts'

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

function boot(stored: string | null, broken = false, deviceDark = true) {
  const root = { dataset: {} as Record<string, string> }
  let color = ''
  runInNewContext(read('public/theme-init.js'), {
    matchMedia: () => ({ matches: deviceDark }),
    localStorage: {
      getItem: (key: string) => {
        if (broken) throw new Error('blocked')
        return key === APPEARANCE_KEY ? stored : null
      },
    },
    document: {
      documentElement: root,
      querySelector: () => ({ setAttribute: (_: string, value: string) => (color = value) }),
    },
  })
  return { theme: root.dataset.theme, color }
}

test('tanlov bo‘lmasa yoki eskirgan bo‘lsa sayt qurilmaga ergashadi', () => {
  for (const value of [null, 'blue', 'light', 'dark', 'system', 'light:light'])
    assert.equal(parseAppearance(value, true), 'system', String(value))
  assert.equal(resolveAppearance('system', false), 'light')
  assert.equal(resolveAppearance('system', true), 'dark')
})

test('qo‘lda tanlov qurilma mavzusi almashguncha saqlanadi', () => {
  const saved = storeAppearance('light', true)
  assert.equal(parseAppearance(saved, true), 'light')
  assert.equal(parseAppearance(saved, false), 'system')
  assert.equal(storeAppearance('system', true), 'system')
})

test('theme-init sahifa chizilishidan oldin o‘sha qoidani qo‘llaydi', () => {
  assert.deepEqual(boot('light:dark', false, true), { theme: 'light', color: PAGE_COLOR.light })
  assert.deepEqual(boot('light:dark', false, false), { theme: 'light', color: PAGE_COLOR.light })
  assert.equal(boot('dark:dark', false, false).theme, 'light')
  assert.equal(boot('light', false, true).theme, 'dark')
  assert.deepEqual(boot(null, false, true), { theme: 'dark', color: PAGE_COLOR.dark })
  assert.equal(boot('dark:dark', true, false).theme, 'light')
})

test('theme-init tashqi fayl sifatida ulanadi (CSP inline skriptni bloklaydi)', () => {
  const html = read('index.html')
  assert.match(html, /<script src="\/theme-init\.js"><\/script>/)
  assert.ok(html.indexOf('theme-init.js') < html.indexOf('<style>'))
})
