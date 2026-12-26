import assert from 'node:assert/strict'
import test from 'node:test'
import { yearSquares } from '../src/features/wrapped/yearSquares.ts'

const picture = (year: number) => {
  const cells = yearSquares(year)
  return Array.from({ length: 7 }, (_, y) =>
    Array.from({ length: 25 }, (_, x) => {
      const cell = cells.find((c) => c.x === x + 2 && c.y === y + 2)
      return !cell ? '.' : cell.tone === 'gold' ? 'g' : '#'
    }).join(''),
  )
}

test('yearSquares: the year is written in squares, the last one gold', () => {
  assert.deepEqual(picture(2026), [
    '..###...###...###....#g..',
    '.#...#.#...#.#...#..#....',
    '.....#.#...#.....#.#.....',
    '...##..#...#...##..####..',
    '..#....#...#..#....#...#.',
    '.#.....#...#.#.....#...#.',
    '.#####..###..#####..###..',
  ])
})

test('yearSquares: portrait puts two digits on each line', () => {
  const cells = yearSquares(2026)
  const first = cells.find((c) => c.x === 4 && c.y === 2)!
  assert.deepEqual([first.px, first.py, first.delay], [2, 3, 4])
  const third = cells.find((c) => c.x === 16 && c.y === 2)!
  assert.deepEqual([third.px, third.py], [2, 11])
})

test('yearSquares: every digit can be drawn', () => {
  assert.ok(yearSquares(3456).length > 30)
  assert.ok(yearSquares(7189).length > 30)
})
