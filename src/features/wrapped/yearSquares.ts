const DIGITS = [
  '.###. #...# #...# #...# #...# #...# .###.',
  '..#.. .##.. ..#.. ..#.. ..#.. ..#.. .###.',
  '.###. #...# ....# ..##. .#... #.... #####',
  '.###. #...# ....# ..##. ....# #...# .###.',
  '...#. ..##. .#.#. #..#. ##### ...#. ...#.',
  '##### #.... ####. ....# ....# #...# .###.',
  '..##. .#... #.... ####. #...# #...# .###.',
  '##### ....# ...#. ..#.. .#... .#... .#...',
  '.###. #...# #...# .###. #...# #...# .###.',
  '.###. #...# #...# .#### ....# ...#. .##..',
].map((digit) => digit.split(' '))

export interface YearSquare {
  x: number
  y: number
  px: number
  py: number
  delay: number
  tone: 'light' | 'shade' | 'gold'
}

export function yearSquares(year: number): YearSquare[] {
  const cells = [...String(year)].flatMap((digit, place) =>
    DIGITS[Number(digit)]!.flatMap((row, r) =>
      [...row].flatMap((mark, c) => {
        if (mark !== '#') return []
        const x = 3 + place * 6 + c
        const y = 2 + r
        const px = 1 + (place % 2) * 6 + c
        const py = 3 + Math.floor(place / 2) * 8 + r
        return [{ x, y, px, py, delay: x + y - 2, tone: (x + y) % 2 ? ('shade' as const) : ('light' as const) }]
      }),
    ),
  )
  const last = cells.reduce((best, cell) => (cell.y < best.y || (cell.y === best.y && cell.x > best.x) ? cell : best))
  return cells.map((cell) => (cell === last ? { ...cell, tone: 'gold' } : cell))
}
