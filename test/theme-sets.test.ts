import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { en } from '../src/i18n/en.ts'
import { ru } from '../src/i18n/ru.ts'
import { uz } from '../src/i18n/uz.ts'
import { BOARDS, darkSquare } from '../src/pieces/boards.ts'
import { flatTones, mix, toneColor, type FlatSet } from '../src/pieces/flat.ts'

const read = (name: string) => JSON.parse(readFileSync(new URL(`../src/pieces/${name}`, import.meta.url), 'utf8'))
const sets = read('flat-sets.json') as Record<string, FlatSet>
const { finishes } = read('design-data.json') as { finishes: Record<string, { white: string[]; black: string[] }> }
const catalog = readFileSync(new URL('../src/pieces/catalog.ts', import.meta.url), 'utf8')

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}

test('every flat set has six pieces, each starting with its silhouette', () => {
  assert.deepEqual(Object.keys(sets), ['ustoz', 'qirra', 'sodda', 'kontur'])
  for (const [id, set] of Object.entries(sets)) {
    assert.deepEqual(Object.keys(set).sort(), ['b', 'k', 'n', 'p', 'q', 'r'], id)
    for (const layers of Object.values(set)) {
      assert.equal(layers[0]!.tone, 'body')
      for (const l of layers) assert.match(l.d, /^M[^a-df-z]*/i)
    }
  }
})

test('every finish gives every layer a real colour', () => {
  for (const [finish, { white, black }] of Object.entries(finishes))
    for (const color of ['w', 'b'] as const) {
      const tones = flatTones(finish, color, color === 'w' ? white : black)
      assert.equal(tones.planes.length, 7)
      for (const set of Object.values(sets))
        for (const layers of Object.values(set))
          for (const l of layers)
            assert.match(l.line ? tones.line : toneColor(tones, l.tone), /^#[0-9A-F]{6}$/, `${finish} ${color}`)
    }
  assert.equal(mix('#000000', '#FFFFFF', 0.5), '#808080')
})

test('names exist in all three languages', () => {
  const presets = [...catalog.matchAll(/key: '([a-z-]+)', theme: \{ board: '([a-z]+)', set: '([a-z]+)'/g)]
  assert.equal(presets.length, 8)
  for (const dict of [uz, en, ru]) {
    for (const id of Object.keys(BOARDS)) assert.ok(dict.theme.boards[id], id)
    for (const id of Object.keys(sets)) assert.ok(dict.theme.sets[id], id)
    for (const [, key, board] of presets) {
      assert.equal(dict.theme.presets[key!]?.length, 2, key)
      assert.ok(BOARDS[board!], board)
    }
  }
})

test('coordinates stay readable on the boards with a drawing', () => {
  const drawn = Object.entries(BOARDS).filter(([, b]) => b.art)
  assert.equal(drawn.length, 6)
  for (const [id, b] of drawn) {
    assert.ok(contrast(b.onLight ?? b.dark, b.light) >= 3, `${id} light`)
    assert.ok(contrast(b.onDark ?? b.light, b.dark) >= 2, `${id} dark ${contrast(b.onDark ?? b.light, b.dark)}`)
    assert.ok(!/["\s]/.test(b.art!.slice(5, -2)), `${id}: the drawing must be a safe CSS address`)
    assert.ok(darkSquare(b).startsWith(b.dark))
  }
  assert.equal(darkSquare(BOARDS.lojuvard!), '#5D74AD')
})
